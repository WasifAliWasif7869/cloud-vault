import mongoose from "mongoose";

export const CONNECTOR_TYPES = ["GoogleDrive"] as const;
export const CONNECTOR_STATUSES = ["syncing", "active", "warning", "error"] as const;
export const CONNECTOR_ERROR_CODES = [
  "invalid_grant",
  "token_expired",
  "insufficient_permissions",
  "sync_failed",
] as const;

export type ConnectorType = (typeof CONNECTOR_TYPES)[number];
export const DRIVE_CONNECTOR_TYPE: ConnectorType = "GoogleDrive";
export type ConnectorStatus = (typeof CONNECTOR_STATUSES)[number];
export type ConnectorErrorCode = (typeof CONNECTOR_ERROR_CODES)[number];

const connectorSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Types.ObjectId, required: true, ref: "User" },
    name: { type: String, required: true },
    type: { type: String, enum: CONNECTOR_TYPES, required: true },
    accessToken: { type: String, required: false, default: "" },
    refreshToken: { type: String, required: false, default: "" },
    expiryDate: { type: Number, required: false, default: undefined },
    driveRootFolderId: { type: String, required: true },
    startPageToken: { type: String, required: false, default: "" },
    status: { type: String, enum: CONNECTOR_STATUSES, required: false, default: "syncing" },
    errorCode: { type: String, enum: CONNECTOR_ERROR_CODES, required: false, default: null },
    errorMessage: { type: String, required: false, default: null },
    webhook: {
      type: {
        id: { type: String, required: false },
        resourceId: { type: String, required: false },
        expiration: { type: Number, required: false },
        _id: false,
      },
      required: false,
      default: undefined,
    },
  },
  {
    timestamps: true,
    collection: "connectors",
  },
);

export type ConnectorModelType = mongoose.InferSchemaType<typeof connectorSchema>;

connectorSchema.index({ userId: 1, type: 1 });

const ConnectorModel =
  (mongoose.models.Connector as mongoose.Model<ConnectorModelType>) ||
  mongoose.model<ConnectorModelType>("Connector", connectorSchema);

export const findDriveConnector = (userId: string) => ConnectorModel.findOne({ userId, type: DRIVE_CONNECTOR_TYPE });

export default ConnectorModel;
