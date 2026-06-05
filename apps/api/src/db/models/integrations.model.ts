import mongoose from "mongoose";
import { getIntegrationIds } from "../../config/integrations.js";

const googleDriveSchema = new mongoose.Schema({
  details: {
    accessToken: { type: String, required: false, default: "" },
    refreshToken: { type: String, required: false, default: "" },
    expiryDate: { type: Number, required: false, default: undefined },
    driveRootFolderId: { type: String, required: true },
    startPageToken: { type: String, required: false, default: "" },
    syncActive: { type: Boolean, required: false, default: false },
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
});

export type GoogleDriveSchemaType = mongoose.InferSchemaType<typeof googleDriveSchema>;

const integrationIds = getIntegrationIds();

const integrationSchema = new mongoose.Schema(
  {
    integrationId: {
      type: String,
      enum: integrationIds,
      required: true,
    },
    userId: { type: mongoose.Types.ObjectId, required: true },
  },
  {
    discriminatorKey: "integrationId",
    timestamps: true,
  },
);

type IntegrationSchemaType = mongoose.InferSchemaType<typeof integrationSchema>;

type GoogleDriveModelType = GoogleDriveSchemaType & IntegrationSchemaType;

const IntegrationModel =
  (mongoose.models.Integration as mongoose.Model<IntegrationSchemaType>) ||
  mongoose.model<IntegrationSchemaType>("Integration", integrationSchema);

integrationSchema.index({ userId: 1, integrationId: 1 });
export const GoogleDriveModel =
  (IntegrationModel.discriminators?.GoogleDrive as mongoose.Model<GoogleDriveModelType>) ||
  IntegrationModel.discriminator<GoogleDriveModelType>("GoogleDrive", googleDriveSchema);

export default IntegrationModel;
