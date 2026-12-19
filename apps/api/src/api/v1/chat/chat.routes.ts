import { Router } from "express";
import { chatMessageRateLimit } from "../../../middleware/rate-limit.middleware.js";
import { validateSchema } from "../../../middleware/validator.middleware.js";
import * as chatController from "./chat.controller.js";
import { chatParamsSchema, renameChatSchema, saveChatImageSchema, sendMessageSchema } from "./chat.schema.js";

export const chatRouter: Router = Router();

chatRouter.get("/", chatController.listMyChats);
chatRouter.patch("/", validateSchema(renameChatSchema), chatController.renameMyChat);
chatRouter.delete("/", validateSchema(chatParamsSchema), chatController.deleteMyChat);
chatRouter.get("/models", chatController.listModels);
chatRouter.get("/messages", validateSchema(chatParamsSchema), chatController.listMessages);
chatRouter.post("/messages", chatMessageRateLimit, validateSchema(sendMessageSchema), chatController.sendMessage);
chatRouter.post("/images", validateSchema(saveChatImageSchema), chatController.saveImage);
