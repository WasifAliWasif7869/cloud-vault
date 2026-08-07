import type { IncomingHttpHeaders } from "node:http";
import { findDriveConnector } from "../../../../db/models/connector.model.js";
import { AppError } from "../../../../lib/app-error.js";
import { driveDeltaSyncQueue } from "../../integrations/queues/drive-delta-sync.js";

export const handleGoogleDriveWebhook = async (userId: string, headers: IncomingHttpHeaders) => {
  const channelId = headers["x-goog-channel-id"] as string | undefined;

  const connector = await findDriveConnector(userId);
  if (!connector?.webhook?.id || connector.webhook.id !== channelId) {
    throw AppError.unauthorized("Invalid webhook channel ID");
  }

  if (headers["x-goog-resource-state"] === "sync") return;

  await driveDeltaSyncQueue.add("deltaSync", { userId });
};
