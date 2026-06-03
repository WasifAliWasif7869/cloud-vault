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
  },
);

export type IntegrationSchemaType = mongoose.InferSchemaType<typeof integrationSchema>;

type GoogleDriveModelType = GoogleDriveSchemaType & IntegrationSchemaType;

const IntegrationModel =
  (mongoose.models.Integration as mongoose.Model<IntegrationSchemaType>) ||
  mongoose.model<IntegrationSchemaType>("Integration", integrationSchema);

export const GoogleDriveModel =
  (IntegrationModel.discriminators?.GoogleDrive as mongoose.Model<GoogleDriveModelType>) ||
  IntegrationModel.discriminator<GoogleDriveModelType>("GoogleDrive", googleDriveSchema);

export default IntegrationModel;
