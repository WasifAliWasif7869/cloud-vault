import mongoose, { type InferRawDocType } from "mongoose";
import { ACTIVITY_RETENTION_PERIOD } from "../../config/constants.js";

export const ACTIVITY_ACTIONS = [
  "file.uploaded",
  "file.edited",
  "file.renamed",
  "file.trashed",
  "file.restored",
  "file.deleted",
  "file.processing_retried",
  "file.moved",
  "file.downloaded",
  "file.zip_downloaded",
  "folder.created",
  "folder.renamed",
  "folder.trashed",
  "folder.restored",
  "folder.deleted",
  "folder.moved",
  "upload.cancelled",
  "auth.signed_up",
  "auth.signed_in",
  "auth.signed_out",
  "security.password_changed",
  "security.session_revoked",
  "security.all_sessions_revoked",
  "account.profile_updated",
  "account.email_changed",
  "integration.drive_connected",
  "integration.drive_renamed",
  "integration.drive_disconnected",
  "integration.drive_synced",
  "integration.drive_sync_completed",
  "billing.subscribed",
  "billing.subscription_cancelled",
  "billing.subscription_resumed",
] as const;

export const ACTIVITY_CATEGORIES = ["files", "security", "account", "integrations", "billing"] as const;

const activityConfig = {
  userId: { type: mongoose.Types.ObjectId, required: true, ref: "User" },
  action: { type: String, enum: ACTIVITY_ACTIONS, required: true },
  category: { type: String, enum: ACTIVITY_CATEGORIES, required: true },
  targetId: { type: String, required: false, default: null },
  targetName: { type: String, required: false, default: null },
  targetType: { type: String, required: false, default: null },
  targetMimeType: { type: String, required: false, default: null },
  targetSource: { type: String, required: false, default: null },
  location: { type: [mongoose.Schema.Types.Mixed], required: false, default: [] },
  metadata: { type: Map, of: mongoose.Schema.Types.Mixed, required: false, default: {} },
  ip: { type: String, required: false, default: null },
  browser: { type: String, required: false, default: null },
  os: { type: String, required: false, default: null },
  deviceType: { type: String, required: false, default: null },
} as const;

export type ActivityModelType = InferRawDocType<typeof activityConfig>;
export type ActivityAction = (typeof ACTIVITY_ACTIONS)[number];
export type ActivityCategory = (typeof ACTIVITY_CATEGORIES)[number];

const ActivitySchema = new mongoose.Schema(activityConfig, {
  timestamps: { createdAt: true, updatedAt: false },
  collection: "activities",
});

ActivitySchema.index({ userId: 1, createdAt: -1 });
ActivitySchema.index({ userId: 1, category: 1, createdAt: -1 });
ActivitySchema.index({ createdAt: 1 }, { expireAfterSeconds: ACTIVITY_RETENTION_PERIOD / 1000 });

const ActivityModel =
  (mongoose.models.Activity as mongoose.Model<ActivityModelType>) ||
  mongoose.model<ActivityModelType>("Activity", ActivitySchema);

export default ActivityModel;
