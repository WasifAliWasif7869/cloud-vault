import type { IncomingHttpHeaders } from "node:http";
import { AppError } from "../../../lib/app-error.js";
import { verifyWebhookToken } from "../../../lib/jwt.js";
import { driveDeltaSyncQueue } from "../../../queues/drive-delta-sync.js";

export const handleGoogleDriveWebhook = async (userId: string, headers: IncomingHttpHeaders) => {
  const channelToken = headers["x-goog-channel-token"] as string | undefined;
  const payload = verifyWebhookToken(channelToken);
  if (!payload || payload.userId !== userId) {
    throw AppError.unauthorized("Invalid webhook channel token");
  }

  // Google sends a "sync" ping when the watch channel is first registered — nothing to process.
  if (headers["x-goog-resource-state"] === "sync") return;

  await driveDeltaSyncQueue.add("deltaSync", { userId });
};
