import { Router } from "express";
import { googleDriveWebhook, stripeWebhook } from "./webhooks.controllers.js";

export const webhooksRouter: Router = Router();

webhooksRouter.post("/google-drive/:connectorId", googleDriveWebhook);
webhooksRouter.post("/stripe", stripeWebhook);
