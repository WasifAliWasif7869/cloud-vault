import { Router } from "express";
import { validateSchema } from "../../../middleware/validator.middleware.js";
import * as integrationsController from "./integrations.controller.js";
import * as integrationsSchema from "./integrations.schema.js";

export const integrationsRouter: Router = Router();

integrationsRouter.get("/google-drive-auth", integrationsController.googleDriveAuthUrl);
integrationsRouter.get("/google-drive/callback", integrationsController.googleDriveCallback);
integrationsRouter.post("/generate-auth-url", integrationsController.generateAuthUrl);

integrationsRouter.get("/connectors", integrationsController.listConnectors);
integrationsRouter.patch(
  "/connectors/:connectorId",
  validateSchema(integrationsSchema.renameConnectorSchema),
  integrationsController.renameConnector,
);
integrationsRouter.delete("/connectors/:connectorId", integrationsController.deleteDriveConnector);
integrationsRouter.post("/connectors/:connectorId/sync", integrationsController.forceDriveSync);
integrationsRouter.get("/connectors/:connectorId/stats", integrationsController.getConnectorSyncStats);
