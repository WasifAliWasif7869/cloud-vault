import mongoose from "mongoose";

const uploadingDocuments = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Types.ObjectId,
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
    },
    hash: {
      type: String,
      required: true,
      unique: true,
    },
    bucketPath: {
      type: String,
      required: true,
    },
    eTags: {
      type: [{ partNumber: Number, ETag: String }],
      required: false,
      default: [],
    },
    uploadId: {
      type: String,
      required: true,
    },
  },
  { timestamps: true },
);

type uploadingDocumentsType = mongoose.InferSchemaType<typeof uploadingDocuments>;

const UploadingDocuments =
  (mongoose.models.UploadingDocuments as mongoose.Model<uploadingDocumentsType>) ||
  mongoose.model<uploadingDocumentsType>("UploadingDocuments", uploadingDocuments);

export default UploadingDocuments;
