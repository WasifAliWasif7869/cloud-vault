import type { Request, Response } from "express";
import { config } from "../../../config/index.js";
import {
  connectGoogleDrive,
  deleteUserIntegration,
  forceSyncDriveForUser,
  generateGoogleDriveAuthUrl,
  getDriveStatus,
} from "./integrations.service.js";
import GoogleDriveModel from "../../../db/models/google-drive.model.js";

export const googleDriveAuthUrl = (_req: Request, res: Response) => {
  const url = generateGoogleDriveAuthUrl();
  return res.ok({ message: "Url generated", url });
};

export const deleteIntegration = async (req: Request, res: Response) => {
  const userId = req.user._id.toString();
  await deleteUserIntegration(userId);
  return res.ok({ message: "Integration deleted successfully" });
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
  const userId = req.user._id.toString();
  await connectGoogleDrive(userId, code);
  return res.redirect(`${config.frontendBaseUrl}/callback`);
};

export const forceDriveSync = async (req: Request, res: Response) => {
  const userId = req.user._id.toString();
  await forceSyncDriveForUser(userId);
  return res.ok({ message: "Resync triggered successfully" });
};

export const googleDriveStatus = async (req: Request, res: Response) => {
  const userId = req.user._id.toString();
  const driveStatus = await getDriveStatus({ userId });
  return res.ok({ message: "Status Fetched Successfully", driveStatus });
};
