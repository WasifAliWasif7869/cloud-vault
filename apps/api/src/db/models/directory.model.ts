import mongoose, { type InferRawDocType } from "mongoose"

const DirectoryConfig = {
  name: { type: String, required: false, default: null },
  userId: { type: mongoose.Types.ObjectId, required: true, ref: "User" },
  parentId: { type: mongoose.Types.ObjectId, required: false, default: null },
  size: { type: Number, required: false, default: 0 },
  fileUri: { type: String, required: false, default: null },
  mimeType: { type: String, required: false, default: null },
  thumbnail: { type: String, required: false, default: null },
  type: {
    type: String,
    enum: ["folder", "file"],
    required: false,
    default: null
  }
} as const

export type DirectoryModelType = InferRawDocType<typeof DirectoryConfig>

const DirectoryModel =
  (mongoose.models["Directory"] as mongoose.Model<DirectoryModelType>) ||
  mongoose.model<DirectoryModelType>(
    "Directory",
    new mongoose.Schema(DirectoryConfig, { timestamps: true })
  )

export default DirectoryModel
