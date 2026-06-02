import type { Request, Response } from "express";
import { config } from "../../../config/index.js";
import {
  getAllIntegrationsList,
  type getAuthIntegrationIds,
  INTEGRATION_STATUES,
} from "../../../config/integrations.js";
import IntegrationModel, { GoogleDriveModel } from "../../../db/models/integrations.model.js";
import {
  getGoogleDriveAuthUrl,
  getGoogleDriveTokens,
  getUserDriveClient,
} from "../../../lib/google-auth.js";
import { driveFullSycQueue } from "../../../queues/drive-full-sync.js";
import type { DeleteIntegrationValues } from "./integrations.schema.js";

export const listUserIntegrations = async (req: Request, res: Response) => {
  const userId = req.user._id.toString();
  const currentlyActiveIntegrations = await IntegrationModel.find({
    userId: userId,
  });
  const allIntegrations = getAllIntegrationsList();
  if (!currentlyActiveIntegrations.length) {
    return res.ok({
      message: "Integrations list fetched successfully",
      result: allIntegrations,
    });
  }

  const currentUserStatuses = allIntegrations.map((i) => ({
    ...i,
    status: currentlyActiveIntegrations.some(
      (activeIntegration) => activeIntegration.integrationId === i.integrationId,
    )
      ? INTEGRATION_STATUES.CONNECTED
      : INTEGRATION_STATUES.FUNCTIONAL,
  }));
  return res.ok({
    message: "Integrations list fetched successfully",
    result: currentUserStatuses,
  });
};

export const deleteIntegration = async (req: Request, res: Response) => {
  const { integrationId } = req.body as DeleteIntegrationValues;
  const userId = req.user._id.toString();
  await GoogleDriveModel.findOneAndDelete({ integrationId, userId });
  return res.ok({ message: "Integration deleted successfully" });
};

export const generateAuthUrl = async (req: Request, res: Response) => {
  const integrationId = req.body.integrationId as ReturnType<typeof getAuthIntegrationIds>[number];

  if (integrationId === "GoogleDrive") {
    return res.ok({
      message: "Url generated successfully",
      url: getGoogleDriveAuthUrl(),
    });
  }

  return res.internalServerError();
};

export const googleDriveCallback = async (req: Request, res: Response) => {
  const { code } = req.query as { code: string };
  const userId = req.user._id.toString();
  if (!code) {
    res.badRequest("Invalid Code");
  }
  const tokens = await getGoogleDriveTokens(code);
  if (!tokens) {
    return res.badRequest("Invalid Code");
  }
  const driveClient = getUserDriveClient({ tokens });
  const driveResponse = await driveClient.files.get({
    fileId: "root",
  });
  const driveRootFolderId = driveResponse.data.id;

  if (!driveRootFolderId) {
    return res.badRequest("Drive Root folder id not found");
  }
  await GoogleDriveModel.create({
    integrationId: "GoogleDrive",
    userId,
    details: {
      accessToken: tokens.access_token!,
      refreshToken: tokens.refresh_token!,
      driveRootFolderId,
      expiryDate: tokens.expiry_date!,
      syncActive: true,
    },
  });
  await driveFullSycQueue.add("fullSyncQueue", { userId });
  return res.redirect(`${config.frontendBaseUrl}/dashboard/workspace/integrations`);
};
