import DocumentsModel from "../../../../db/models/documents.model.js";
import FileModel from "../../../../db/models/file.model.js";
import { AppError } from "../../../../lib/app-error.js";
import { needsDocumentConversion } from "../files.shared.js";
import { enqueueDocumentConversion, enqueueVideoProcessing } from "../queues/media-processing.js";
import { broadcastFileUpdate } from "./apply-processed-media.js";

export const retryDocumentProcessing = async ({ userId, documentId }: { userId: string; documentId: string }) => {
  const document = await DocumentsModel.findOne({ userId, documentId })
    .select("fileId documentId name type mimeType source parentId")
    .lean();
  if (!document?.fileId) throw AppError.notFound("Document not found");

  const file = await FileModel.findOneAndUpdate(
    { _id: document.fileId, status: "failed" },
    { $set: { status: "processing" } },
    { new: true },
  ).lean();
  if (!file) throw AppError.badRequest("Only documents that failed processing can be retried");

  const fileId = file._id.toString();
  if (needsDocumentConversion(file.mimeType, file.bucketKey)) {
    await enqueueDocumentConversion(fileId, file.bucketKey);
  } else {
    await enqueueVideoProcessing(fileId, file.bucketKey);
  }
  await broadcastFileUpdate(fileId);
  return document;
};
