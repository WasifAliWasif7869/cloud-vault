import mongoose, { type InferRawDocType } from "mongoose";

const filesConfig = {
  hash: { type: String, required: true },
  size: { type: Number, required: false, default: 0 },
  mimeType: { type: String, required: false, default: null },
  bucketKey: { type: String, required: true },
  thumbnail: { type: String, required: false, default: null },
  status: { type: String, enum: ["processing", "ready", "failed"], required: false, default: "ready" },
  meta: { type: Map, of: mongoose.Schema.Types.Mixed, required: false, default: {} },
  refCount: { type: Number, required: false, default: 0 },
  userCount: { type: Number, required: false, default: 0 },
  crc32: { type: Number, required: false, default: null },
} as const;

export type FilesModelType = InferRawDocType<typeof filesConfig>;

const FileSchema = new mongoose.Schema(filesConfig, { timestamps: true, collection: "files" });

FileSchema.index({ hash: 1 });
FileSchema.index({ refCount: 1 });

const FileModel =
  (mongoose.models.Files as mongoose.Model<FilesModelType>) || mongoose.model<FilesModelType>("Files", FileSchema);

export default FileModel;
