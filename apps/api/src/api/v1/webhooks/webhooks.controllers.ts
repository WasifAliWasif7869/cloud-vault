import type { Request, Response } from "express";
import { handleGoogleDriveWebhook } from "./webhooks.service.js";

export const googleDriveWebhook = async (req: Request, res: Response) => {
  const userId = req.query.userId as string;
  await handleGoogleDriveWebhook(userId, req.headers);
  return res.ok({ message: "Oka" });
};
