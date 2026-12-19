import { Router } from "express";
import { browserSessionRateLimit } from "../../../middleware/rate-limit.middleware.js";
import { validateSchema } from "../../../middleware/validator.middleware.js";
import * as browserController from "./browser.controller.js";
import {
  bookmarkParamsSchema,
  cancelTransferSchema,
  connectTransportSchema,
  consumeSchema,
  createBookmarkSchema,
  importHomeFilesSchema,
  listHomeSchema,
  resumeConsumerSchema,
  saveHomeFileSchema,
  sessionParamsSchema,
  startSessionSchema,
} from "./browser.schema.js";

export const browserRouter: Router = Router();

browserRouter.post(
  "/session",
  browserSessionRateLimit,
  validateSchema(startSessionSchema),
  browserController.startSession,
);
browserRouter.delete("/session", validateSchema(sessionParamsSchema), browserController.stopSession);
browserRouter.post("/transport", validateSchema(sessionParamsSchema), browserController.createTransport);
browserRouter.post("/transport/connect", validateSchema(connectTransportSchema), browserController.connectTransport);
browserRouter.post("/consume", validateSchema(consumeSchema), browserController.consumeMedia);
browserRouter.post("/consume/resume", validateSchema(resumeConsumerSchema), browserController.resumeConsumer);

browserRouter.get("/bookmarks", browserController.listBookmarks);
browserRouter.post("/bookmarks", validateSchema(createBookmarkSchema), browserController.createBookmark);
browserRouter.delete("/bookmarks", validateSchema(bookmarkParamsSchema), browserController.deleteBookmark);
browserRouter.get("/home", validateSchema(listHomeSchema), browserController.listHome);
browserRouter.post("/home/import", validateSchema(importHomeFilesSchema), browserController.importHomeFiles);
browserRouter.post("/home/save", validateSchema(saveHomeFileSchema), browserController.saveHomeFile);
browserRouter.delete("/home/save", validateSchema(cancelTransferSchema), browserController.cancelHomeSave);
