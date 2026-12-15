import type { Request, Response } from "express";
import { frontendCallbackUrl, oauthFailureMessage } from "../../../lib/oauth-callback.js";
import { recordActivity } from "../activity/activity.shared.js";
import type { RenameConnectorParams } from "./integrations.schema.js";
import { connectGoogleDrive } from "./use-cases/connect-google-drive.js";
import { deleteDriveConnectorAndFiles } from "./use-cases/delete-drive-connector.js";
import { forceSyncDriveForUser } from "./use-cases/force-sync.js";
import { generateGoogleDriveAuthUrl } from "./use-cases/generate-auth-url.js";
import { getConnectorStats } from "./use-cases/get-connector-stats.js";
import { listDriveConnectors } from "./use-cases/list-connectors.js";
import { renameDriveConnector } from "./use-cases/rename-connector.js";

export const googleDriveAuthUrl = (_req: Request, res: Response) => {
  const url = generateGoogleDriveAuthUrl();
  return res.ok({ message: "Url generated", url });
};

export const generateAuthUrl = async (_req: Request, res: Response) => {
  const url = generateGoogleDriveAuthUrl();
  return res.ok({
    message: "Url generated successfully",
    url,
  });
};

export const googleDriveCallback = async (req: Request, res: Response) => {
  const { code, error } = req.query as { code?: string; error?: string };
  const userId = req.user._id;

  if (error) {
    return res.redirect(frontendCallbackUrl("Google Drive access was not granted."));
  }

  try {
    const connector = await connectGoogleDrive(userId, code);
    await recordActivity(req, {
      action: "integration.drive_connected",
      target: { id: connector.id as string, name: connector.accountEmail, type: "connector", source: "GoogleDrive" },
    });
    return res.redirect(frontendCallbackUrl());
  } catch (err) {
    const message = oauthFailureMessage(err, "Could not connect Google Drive. Please try again.");
    return res.redirect(frontendCallbackUrl(message));
  }
};

export const listConnectors = async (req: Request, res: Response) => {
  const userId = req.user._id;
  const connectors = await listDriveConnectors(userId);
  return res.ok({ message: "Connectors fetched successfully", connectors });
};

export const renameConnector = async (req: Request, res: Response) => {
  const userId = req.user._id;
  const connectorId = req.params.connectorId as string;
  const { name } = req.body as RenameConnectorParams;
  const connector = await renameDriveConnector({ userId, connectorId, name });
  await recordActivity(req, {
    action: "integration.drive_renamed",
    target: { id: connectorId, name, type: "connector", source: "GoogleDrive" },
  });
  return res.ok({ message: "Connector renamed successfully", connector });
};

export const deleteDriveConnector = async (req: Request, res: Response) => {
  const userId = req.user._id;
  const connectorId = req.params.connectorId as string;
  const connector = await deleteDriveConnectorAndFiles(userId, connectorId);
  await recordActivity(req, {
    action: "integration.drive_disconnected",
    target: {
      id: connectorId,
      name: connector.name || connector.accountEmail,
      type: "connector",
      source: "GoogleDrive",
    },
  });
  return res.ok({ message: "Drive disconnected successfully" });
};

export const forceDriveSync = async (req: Request, res: Response) => {
  const userId = req.user._id;
  const connectorId = req.params.connectorId as string;
  await forceSyncDriveForUser(userId, connectorId);
  await recordActivity(req, {
    action: "integration.drive_synced",
    target: { id: connectorId, type: "connector", source: "GoogleDrive" },
  });
  return res.ok({ message: "Resync triggered successfully" });
};

export const getConnectorSyncStats = async (req: Request, res: Response) => {
  const userId = req.user._id;
  const connectorId = req.params.connectorId as string;
  const stats = await getConnectorStats(userId, connectorId);
  return res.ok({ message: "Connector stats fetched successfully", stats });
};
