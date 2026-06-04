import type { Request, Response } from "express";
import { config } from "../../../config/index.js";
import type { getAuthIntegrationIds } from "../../../config/integrations.js";
import type { DeleteIntegrationValues } from "./integrations.schema.js";
import {
  connectGoogleDrive,
  deleteUserIntegration,
  forceSyncDriveForUser,
  generateIntegrationAuthUrl,
  listIntegrationsForUser,
} from "./integrations.service.js";

export const listUserIntegrations = async (req: Request, res: Response) => {
  const userId = req.user._id.toString();
  const integrations = await listIntegrationsForUser(userId);
  return res.ok({
    message: "Integrations list fetched successfully",
    integrations,
  });
};

export const deleteIntegration = async (req: Request, res: Response) => {
  const { integrationId } = req.body as DeleteIntegrationValues;
  const userId = req.user._id.toString();
  await deleteUserIntegration(userId, integrationId);
  return res.ok({ message: "Integration deleted successfully" });
};

export const generateAuthUrl = async (req: Request, res: Response) => {
  const integrationId = req.body.integrationId as ReturnType<typeof getAuthIntegrationIds>[number];
  const url = generateIntegrationAuthUrl(integrationId);
  return res.ok({
    message: "Url generated successfully",
    url,
  });
};

export const googleDriveCallback = async (req: Request, res: Response) => {
  const { code } = req.query as { code: string };
  const userId = req.user._id.toString();
  await connectGoogleDrive(userId, code);
  return res.redirect(`${config.frontendBaseUrl}/dashboard/workspace/integrations`);
};

export const forceDriveSync = async (req: Request, res: Response) => {
  const userId = req.user._id.toString();
  await forceSyncDriveForUser(userId);
  return res.ok({ message: "Resync triggered successfully" });
};
