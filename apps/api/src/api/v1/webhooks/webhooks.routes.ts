import { Router } from "express";
import { googleDriveWebhook } from "./webhooks.controllers.js";

export const webhooksRouter: Router = Router();

webhooksRouter.post("/google-drive/:userId", googleDriveWebhook);
