import mongoose from "mongoose";

export const APP_SETTINGS_ID = "app";

const settingsSchema = new mongoose.Schema(
  {
    _id: { type: String, required: true },
    version: { type: Number, required: true, default: 0 },
    data: { type: mongoose.Schema.Types.Mixed, required: true },
    updatedBy: { type: mongoose.Types.ObjectId, ref: "User", default: null },
  },
  { timestamps: true, collection: "settings", minimize: false },
);

export type SettingsModelType = mongoose.InferSchemaType<typeof settingsSchema>;

const SettingsModel =
  (mongoose.models.Settings as mongoose.Model<SettingsModelType>) ||
  mongoose.model<SettingsModelType>("Settings", settingsSchema);

export default SettingsModel;
