import cookieParser from "cookie-parser";
import cors from "cors";
import express, { type Express } from "express";
import fileUpload from "express-fileupload";
import { v1Router } from "./api/v1/index.js";
import {
  MAX_SIMPLE_FILES_SIZE,
  STRIPE_WEBHOOK_PATH,
  UPLOAD_INITIATE_BODY_LIMIT,
  UPLOAD_INITIATE_PATH,
  ZIP_PLAN_BODY_LIMIT,
  ZIP_ROUTES_PATH,
} from "./config/constants.js";
import { httpLogger } from "./lib/logger.js";
import { metricsMiddleware } from "./lib/metrics.js";
import { deviceMiddleware } from "./middleware/device.middleware.js";
import { errorMiddleware } from "./middleware/error.middleware.js";
import { AttachHandlers } from "./middleware/handlers.js";
import { notFoundMiddleware } from "./middleware/not-found.middleware.js";
import { timezoneMiddleware } from "./middleware/timezone.middleware.js";
import "./workers/worker-loader.js";
import { config } from "./config/index.js";

export const createApp: () => Express = () => {
  const app = express();
  app.use(metricsMiddleware);
  app.use(httpLogger);
  app.use(cookieParser());
  app.use(cors({ origin: config.allowedOrigins, credentials: true }));
  app.use(AttachHandlers);
  app.use(STRIPE_WEBHOOK_PATH, express.raw({ type: "application/json" }));
  app.use(ZIP_ROUTES_PATH, express.json({ limit: ZIP_PLAN_BODY_LIMIT }));
  app.use(UPLOAD_INITIATE_PATH, express.json({ limit: UPLOAD_INITIATE_BODY_LIMIT }));
  app.use(express.json());
  app.set("trust proxy", config.trustProxy);
  app.use(
    fileUpload({
      limits: { fileSize: MAX_SIMPLE_FILES_SIZE },
      abortOnLimit: true,
    }),
  );
  app.use(deviceMiddleware);
  app.use(timezoneMiddleware);

  app.use(express.urlencoded({ extended: true }));

  app.get("/", (_req, res) => {
    res.send("OK");
  });

  app.use("/api/v1", v1Router);

  app.use(notFoundMiddleware);
  app.use(errorMiddleware);

  return app;
};
