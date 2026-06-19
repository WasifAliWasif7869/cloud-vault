import mongoose from "mongoose";

const googleDriveSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Types.ObjectId, required: true },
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
  },
  {
    timestamps: true,
    collection: "integrations",
  },
);

export type GoogleDriveSchemaType = mongoose.InferSchemaType<typeof googleDriveSchema>;

googleDriveSchema.index({ userId: 1 });

const GoogleDriveModel =
  (mongoose.models.GoogleDrive as mongoose.Model<GoogleDriveSchemaType>) ||
  mongoose.model<GoogleDriveSchemaType>("GoogleDrive", googleDriveSchema);

export default GoogleDriveModel;
