import { Router } from "express";
import * as integrationsController from "./integrations.controller.js";

export const integrationsRouter: Router = Router();

integrationsRouter.get(
  "/google-drive-auth",
  integrationsController.googleDriveAuthUrl,
);
integrationsRouter.get(
  "/google-drive-status",
  integrationsController.googleDriveStatus,
);
integrationsRouter.delete(
  "/google-drive",
  integrationsController.deleteDriveConnector,
);
integrationsRouter.post(
  "/force-drive-sync",
  integrationsController.forceDriveSync,
);

integrationsRouter.get(
  "/google-drive/callback",
  integrationsController.googleDriveCallback,
);

integrationsRouter.post(
  "/generate-auth-url",
  integrationsController.generateAuthUrl,
);
