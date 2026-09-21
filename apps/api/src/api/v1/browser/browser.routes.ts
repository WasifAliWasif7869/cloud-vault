import { Router } from "express";
import { validateSchema } from "../../../middleware/validator.middleware.js";
import * as browserController from "./browser.controller.js";
import {
  bookmarkParamsSchema,
  connectTransportSchema,
  consumeSchema,
  createBookmarkSchema,
  resumeConsumerSchema,
  sessionParamsSchema,
} from "./browser.schema.js";

export const browserRouter: Router = Router();

browserRouter.post("/session", browserController.startSession);
browserRouter.delete("/session", validateSchema(sessionParamsSchema), browserController.stopSession);
browserRouter.post("/transport", validateSchema(sessionParamsSchema), browserController.createTransport);
browserRouter.post("/transport/connect", validateSchema(connectTransportSchema), browserController.connectTransport);
browserRouter.post("/consume", validateSchema(consumeSchema), browserController.consumeMedia);
browserRouter.post("/consume/resume", validateSchema(resumeConsumerSchema), browserController.resumeConsumer);

browserRouter.get("/bookmarks", browserController.listBookmarks);
browserRouter.post("/bookmarks", validateSchema(createBookmarkSchema), browserController.createBookmark);
browserRouter.delete("/bookmarks", validateSchema(bookmarkParamsSchema), browserController.deleteBookmark);
