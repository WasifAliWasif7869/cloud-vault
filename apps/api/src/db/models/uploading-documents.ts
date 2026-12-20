import mongoose from "mongoose";

const uploadingDocuments = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Types.ObjectId,
      required: true,
    },
    name: {
      type: String,
      required: true,
    },
    size: { type: Number, required: true, default: 0 },
    hash: {
      type: String,
      required: true,
    },
    partHashes: {
      type: [String],
      default: undefined,
      select: false,
    },
    bucketKey: {
      type: String,
      required: function (this: { sessionUrl?: string | null }) {
        return !this.sessionUrl;
      },
      default: null,
    },
    uploadId: {
      type: String,
      required: function (this: { sessionUrl?: string | null }) {
        return !this.sessionUrl;
      },
      default: null,
    },
    sessionUrl: {
      type: String,
      required: function (this: { uploadId?: string | null }) {
        return !this.uploadId;
      },
      default: null,
    },
    mimeType: {
      type: String,
      required: false,
      default: null,
    },
    fileExtension: {
      type: String,
      required: false,
      default: null,
    },
    parentId: {
      type: String,
      required: true,
    },
    source: {
      type: String,
      enum: ["uploaded", "drive"],
      required: true,
    },
    connectorId: {
      type: mongoose.Types.ObjectId,
      ref: "Connector",
      required: false,
      default: null,
    },
  },
  { timestamps: true },
);

type uploadingDocumentsType = mongoose.InferSchemaType<typeof uploadingDocuments>;

uploadingDocuments.index({ userId: 1, hash: 1 });

const UploadingDocuments =
  (mongoose.models.UploadingDocuments as mongoose.Model<uploadingDocumentsType>) ||
  mongoose.model<uploadingDocumentsType>("UploadingDocuments", uploadingDocuments);

export default UploadingDocuments;
