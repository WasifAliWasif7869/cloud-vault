import { Router } from "express";
import { validateSchema } from "../../../middleware/validator.js";
import {
  deleteIntegration,
  generateAuthUrl,
  googleDriveCallback,
  listUserIntegrations,
} from "./integrations.controller.js";
import { DeleteIntegrationSchema, GenerateAuthUrlSchema } from "./integrations.schema.js";

export const integrationsRouter: Router = Router();

integrationsRouter.get("/list-user-integrations", listUserIntegrations);
integrationsRouter.get("/google-drive/callback", googleDriveCallback);

integrationsRouter.post(
  "/generate-auth-url",
  validateSchema(GenerateAuthUrlSchema),
  generateAuthUrl,
);

integrationsRouter.delete(
  "/delete-integration",
  validateSchema(DeleteIntegrationSchema),
  deleteIntegration,
);
