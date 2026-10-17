import DocumentsModel from "../../../../db/models/documents.model.js";
import FileModel from "../../../../db/models/file.model.js";
import { AppError } from "../../../../lib/app-error.js";
import * as storage from "../../../../lib/storage.js";
import { fileCaptions, fileHlsPrefix } from "../files.shared.js";

export const getCaptionVtt = async ({
  userId,
  documentId,
  index,
}: {
  userId: string;
  documentId: string;
  index: number;
}) => {
  const doc = await DocumentsModel.findOne({ userId, documentId }).select("fileId").lean();
  if (!doc?.fileId) throw AppError.notFound("Document not found");
  const file = await FileModel.findById(doc.fileId).select("status meta").lean();
  const prefix = file?.status === "ready" ? fileHlsPrefix(file) : null;
  const caption = file && Number.isInteger(index) ? fileCaptions(file)[index] : undefined;
  if (!prefix || !caption) throw AppError.notFound("Caption track not found");
  return storage.getFileText(`${prefix}/${caption.file}`);
};
