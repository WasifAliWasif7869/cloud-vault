import type { Request, Response } from "express";
import { handleGoogleDriveWebhook } from "./use-cases/handle-google-drive-webhook.js";

export const googleDriveWebhook = async (req: Request, res: Response) => {
  const userId = req.params.userId as string;
  await handleGoogleDriveWebhook(userId, req.headers);
  return res.ok({ message: "Ok" });
};
