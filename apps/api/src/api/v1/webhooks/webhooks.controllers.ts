import type { Request, Response } from "express";
import { handleGoogleDriveWebhook } from "./use-cases/handle-google-drive-webhook.js";
import { handleStripeWebhook } from "./use-cases/handle-stripe-webhook.js";

export const googleDriveWebhook = async (req: Request, res: Response) => {
  const connectorId = req.params.connectorId as string;
  await handleGoogleDriveWebhook(connectorId, req.headers);
  return res.ok({ message: "Ok" });
};

export const stripeWebhook = async (req: Request, res: Response) => {
  const signature = req.headers["stripe-signature"] as string | undefined;
  await handleStripeWebhook(req.body as Buffer, signature);
  return res.ok({ message: "Ok" });
};
