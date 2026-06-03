import type { IncomingHttpHeaders } from "node:http";
import { AppError } from "../../../lib/app-error.js";
import { verifyWebhookToken } from "../../../lib/jwt.js";

export const handleGoogleDriveWebhook = async (userId: string, headers: IncomingHttpHeaders) => {
  const channelToken = headers["x-goog-channel-token"] as string | undefined;
  const payload = verifyWebhookToken(channelToken);
  if (!payload || payload.userId !== userId) {
    throw AppError.unauthorized("Invalid webhook channel token");
  }

  console.log(userId);
  console.log(headers);
};
