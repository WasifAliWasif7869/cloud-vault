import type { IncomingHttpHeaders } from "node:http";
import mongoose from "mongoose";
import ConnectorModel, { DRIVE_CONNECTOR_TYPE } from "../../../../db/models/connector.model.js";
import { AppError } from "../../../../lib/app-error.js";
import { driveDeltaSyncQueue } from "../../integrations/queues/drive-delta-sync.js";

export const handleGoogleDriveWebhook = async (connectorId: string, headers: IncomingHttpHeaders) => {
  const channelId = headers["x-goog-channel-id"] as string | undefined;
  if (!mongoose.Types.ObjectId.isValid(connectorId)) {
    throw AppError.unauthorized("Invalid webhook channel ID");
  }

  const connector = await ConnectorModel.findOne({ _id: connectorId, type: DRIVE_CONNECTOR_TYPE })
    .select("webhook")
    .lean();
  if (!connector?.webhook?.id || connector.webhook.id !== channelId) {
    throw AppError.unauthorized("Invalid webhook channel ID");
  }

  if (headers["x-goog-resource-state"] === "sync") return;

  await driveDeltaSyncQueue.add("deltaSync", { connectorId });
};
