import mongoose, { type InferRawDocType } from "mongoose";
import { NOTIFICATION_READ_RETENTION_PERIOD } from "../../config/constants.js";

export const NOTIFICATION_TONES = ["info", "success", "warning", "error"] as const;
export const NOTIFICATION_STATUSES = ["processing", "ready", "failed"] as const;
export const NOTIFICATION_ACTIONS = ["retryProcessing"] as const;

export type NotificationTone = (typeof NOTIFICATION_TONES)[number];
export type NotificationStatus = (typeof NOTIFICATION_STATUSES)[number];
export type NotificationAction = (typeof NOTIFICATION_ACTIONS)[number];

const notificationConfig = {
  userId: { type: mongoose.Types.ObjectId, required: true, ref: "User" },
  event: { type: String, required: true },
  category: { type: String, required: true },
  key: { type: String, required: false, default: null },
  title: { type: String, required: true },
  message: { type: String, required: true },
  tone: { type: String, enum: NOTIFICATION_TONES, required: true },
  documentId: { type: String, required: false, default: null },
  fileName: { type: String, required: false, default: null },
  mimeType: { type: String, required: false, default: null },
  status: { type: String, enum: NOTIFICATION_STATUSES, required: false, default: null },
  action: { type: String, enum: NOTIFICATION_ACTIONS, required: false, default: null },
  lastEventAt: { type: Date, required: true, default: Date.now },
  readAt: { type: Date, required: false, default: null },
} as const;

export type NotificationModelType = InferRawDocType<typeof notificationConfig> & {
  _id: mongoose.Types.ObjectId;
};

const NotificationSchema = new mongoose.Schema(notificationConfig, {
  timestamps: true,
  collection: "notifications",
});

NotificationSchema.index({ userId: 1, lastEventAt: -1 });
NotificationSchema.index({ userId: 1, readAt: 1, lastEventAt: -1 });
NotificationSchema.index(
  { userId: 1, key: 1 },
  { unique: true, partialFilterExpression: { key: { $type: "string" } } },
);
NotificationSchema.index({ readAt: 1 }, { expireAfterSeconds: NOTIFICATION_READ_RETENTION_PERIOD / 1000 });

const NotificationModel =
  (mongoose.models.Notification as mongoose.Model<NotificationModelType>) ??
  mongoose.model<NotificationModelType>("Notification", NotificationSchema);

export default NotificationModel;
