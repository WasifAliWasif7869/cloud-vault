import mongoose, { type InferRawDocType } from "mongoose";

const documentsConfig = {
  name: { type: String, required: false, default: null },
  userId: { type: mongoose.Types.ObjectId, required: true, ref: "User" },
  parentId: { type: String, required: false, default: null },
  size: { type: Number, required: false, default: 0 },
  starred: { type: Boolean, required: false, default: false },
  trashed: { type: Boolean, required: false, default: false },
  trashedAt: { type: Date, required: false, default: null },
  documentId: { type: String, required: false, default: undefined },
  fileExtension: { type: String, require: false, default: null },
  fileUri: {
    type: String,
    required: false,
    default: null,
  },
  mimeType: { type: String, required: false, default: null },
  thumbnail: {
    type: String,
    required: false,
    default: null,
  },
  originViewLink: { type: String, required: false, default: null },
  hash: { type: String, required: false, default: null },
  integrationId: {
    type: String,
    enum: ["uploaded", "GoogleDrive"],
    required: false,
    default: "uploaded",
  },
  type: {
    type: String,
    enum: ["folder", "file", "shortcut"],
    required: false,
    default: null,
  },
  meta: { type: Map, of: mongoose.Schema.Types.Mixed, required: false, default: {} },
} as const;

export type DocumentsModelType = InferRawDocType<typeof documentsConfig>;

const DocumentSchema = new mongoose.Schema(documentsConfig, { timestamps: true });
DocumentSchema.index({ userId: 1, documentId: 1 }, { unique: true });

const DocumentsModel =
  (mongoose.models.Documents as mongoose.Model<DocumentsModelType>) ||
  mongoose.model<DocumentsModelType>("Documents", DocumentSchema);

export default DocumentsModel;
