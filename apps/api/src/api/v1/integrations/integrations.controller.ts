import type { Request, Response } from "express";
import { config } from "../../../config/index.js";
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
  const { code } = req.query as { code: string };
  const userId = req.user._id;
  await connectGoogleDrive(userId, code);
  return res.redirect(`${config.frontendBaseUrl}/callback`);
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
