import { createHash } from "node:crypto";
import { Readable } from "node:stream";
import { crc32 } from "node:zlib";
import type { UploadedFile } from "express-fileupload";
import DocumentsModel from "../../../../db/models/documents.model.js";
import FileModel from "../../../../db/models/file.model.js";
import { AppError } from "../../../../lib/app-error.js";
import { generateUUID, tryFn } from "../../../../lib/global-functions.js";
import * as storage from "../../../../lib/storage.js";
import { emitDocumentsUpdated } from "../../../../types/socket.js";
import { serializeDocumentForClient } from "../documents.serializer.js";
import { enqueueFileEmbedding } from "../embeddings.shared.js";
import { assertStorageQuota, findOwnDocumentByHash, releaseFileReferences, syncFileCounts } from "../files.shared.js";

const EDITABLE_DOCUMENT = /\.(md|markdown)$/i;
const MARKDOWN_MIME_TYPE = "text/markdown";

const resolveStoredFile = async ({
  userId,
  hash,
  content,
  extension,
  mimeType,
}: {
  userId: string;
  hash: string;
  content: UploadedFile;
  extension: string;
  mimeType: string;
}) => {
  const existing = await findOwnDocumentByHash(userId, hash);
  const existingFile = existing?.fileId ? await FileModel.findById(existing.fileId).lean() : null;
  if (existingFile) return { file: existingFile, reused: true };

  const bucketKey = `documents/${userId}/${generateUUID()}.${extension}`;
  await storage.uploadFileWithStream(bucketKey, Readable.from(content.data), mimeType);
  const file = await FileModel.insertOne({
    hash,
    size: content.size,
    mimeType,
    bucketKey,
    crc32: crc32(content.data),
    status: "ready",
    refCount: 0,
    userCount: 0,
  });
  return { file, reused: false };
};

export const updateExistingDocumentContent = async ({
  user,
  documentId,
  content,
}: {
  user: AuthUserType;
  documentId: string;
  content: UploadedFile;
}) => {
  const userId = user._id.toString();
  const document = await DocumentsModel.findOne({
    userId,
    documentId,
    type: "file",
    source: "uploaded",
    trashed: false,
  });
  if (!document?.fileId) throw AppError.notFound("Document not found");
  if (!EDITABLE_DOCUMENT.test(document.name ?? "")) {
    throw AppError.badRequest("Only Markdown documents can be edited");
  }

  const hash = createHash("sha256").update(content.data).digest("hex");
  const previousFile = await FileModel.findById(document.fileId).select("hash").lean();
  if (previousFile?.hash === hash) return null;

  await assertStorageQuota({ user, size: Math.max(content.size - (document.size ?? 0), 0) });

  const extension = document.name?.split(".").pop()?.toLowerCase() ?? "md";
  const mimeType = document.mimeType || MARKDOWN_MIME_TYPE;
  const { file, reused } = await resolveStoredFile({ userId, hash, content, extension, mimeType });

  const previousFileId = document.fileId;
  const [error] = await tryFn(() =>
    DocumentsModel.updateOne({ _id: document._id }, { $set: { fileId: file._id, size: content.size } }),
  );
  if (error) {
    if (!reused) {
      await FileModel.deleteOne({ _id: file._id });
      await storage.deleteFileFromBucket(file.bucketKey).catch(() => {});
    }
    throw error;
  }

  await syncFileCounts(file._id);
  if (!reused) await enqueueFileEmbedding(file);
  await releaseFileReferences([previousFileId]);

  const updated = await DocumentsModel.findById(document._id).lean();
  if (updated) emitDocumentsUpdated(userId, [await serializeDocumentForClient(updated)]);
  return document;
};
