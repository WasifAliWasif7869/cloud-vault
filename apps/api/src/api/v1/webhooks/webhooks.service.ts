import type { IncomingHttpHeaders } from "node:http";
import { GoogleDriveModel } from "../../../db/models/integrations.model.js";
import { AppError } from "../../../lib/app-error.js";
import { driveDeltaSyncQueue } from "../../../queues/drive-delta-sync.js";

export const handleGoogleDriveWebhook = async (userId: string, headers: IncomingHttpHeaders) => {
  const channelId = headers["x-goog-channel-id"] as string | undefined;

  const integration = await GoogleDriveModel.findOne({ userId, integrationId: "GoogleDrive" });
  if (!integration?.details?.webhook?.id || integration.details.webhook.id !== channelId) {
    throw AppError.unauthorized("Invalid webhook channel ID");
  }

  // Google sends a "sync" ping when the watch channel is first registered — nothing to process.
  if (headers["x-goog-resource-state"] === "sync") return;

  await driveDeltaSyncQueue.add("deltaSync", { userId });
};
