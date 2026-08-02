import type { Request, Response } from "express";
import { frontendCallbackUrl, oauthFailureMessage } from "../../../lib/oauth-callback.js";
import { connectGoogleDrive } from "./use-cases/connect-google-drive.js";
import { deleteDriveIntegrationAndFiles } from "./use-cases/delete-drive-integration.js";
import { forceSyncDriveForUser } from "./use-cases/force-sync.js";
import { generateGoogleDriveAuthUrl } from "./use-cases/generate-auth-url.js";
import { getDriveStatus } from "./use-cases/get-drive-status.js";

export const googleDriveAuthUrl = (_req: Request, res: Response) => {
  const url = generateGoogleDriveAuthUrl();
  return res.ok({ message: "Url generated", url });
};

export const deleteDriveIntegration = async (req: Request, res: Response) => {
  const userId = req.user._id;
  await deleteDriveIntegrationAndFiles(userId);
  return res.ok({ message: "Drive disconnected successfully" });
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
    await connectGoogleDrive(userId, code);
    return res.redirect(frontendCallbackUrl());
  } catch (err) {
    const message = oauthFailureMessage(err, "Could not connect Google Drive. Please try again.");
    return res.redirect(frontendCallbackUrl(message));
  }
};

export const forceDriveSync = async (req: Request, res: Response) => {
  const userId = req.user._id;
  await forceSyncDriveForUser(userId);
  return res.ok({ message: "Resync triggered successfully" });
};

export const googleDriveStatus = async (req: Request, res: Response) => {
  const userId = req.user._id;
  const { driveStatus, driveFolderId } = await getDriveStatus({ userId });
  return res.ok({ message: "Status Fetched Successfully", driveStatus, driveFolderId });
};
