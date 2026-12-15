import type { Readable } from "node:stream";
import mongoose from "mongoose";
import ChatMessageModel, { type ChatBlock, type ChatImageBlock } from "../../../../db/models/chat-message.model.js";
import DocumentsModel from "../../../../db/models/documents.model.js";
import FileModel from "../../../../db/models/file.model.js";
import { AppError } from "../../../../lib/app-error.js";
import { generateUUID, tryFn } from "../../../../lib/global-functions.js";
import * as storage from "../../../../lib/storage.js";
import { emitDocumentsAdded } from "../../../../types/socket.js";
import {
  assertStorageQuota,
  fileNameWithExtension,
  findOwnDocumentByHash,
  initialFileStatus,
  syncFileCounts,
} from "../../documents/files.shared.js";
import { computeChecksumQueue } from "../../documents/queues/compute-checksum.js";
import { generateThumbnailQueue } from "../../documents/queues/generate-thumbnail.js";
import type { SaveChatImageParams } from "../chat.schema.js";

const IMAGE_NAME_MAX_LENGTH = 60;

const imageName = (prompt: string, extension: string) => {
  const base = prompt
    .replace(/[\\/:*?"<>|\s]+/g, " ")
    .trim()
    .slice(0, IMAGE_NAME_MAX_LENGTH)
    .trim();
  return fileNameWithExtension(base || "AI image", extension);
};

const markSaved = (messageId: string, imageId: string, documentId: string) =>
  ChatMessageModel.updateOne(
    { _id: messageId, "blocks.imageId": imageId },
    { $set: { "blocks.$.documentId": documentId } },
  );

const findSavedDocument = async (userId: string, image: ChatImageBlock) => {
  const saved = image.documentId
    ? await DocumentsModel.findOne({ userId, documentId: image.documentId, trashed: { $ne: true } }).lean()
    : null;
  if (saved) return saved;
  const duplicate = await findOwnDocumentByHash(userId, image.hash);
  return duplicate && !duplicate.trashed ? duplicate.toObject() : null;
};

const storeImage = async (user: AuthUserType, image: ChatImageBlock) => {
  const userId = user._id.toString();
  const extension = image.key.split(".").pop() ?? "jpg";
  const bucketKey = `documents/${userId}/${generateUUID()}.${extension}`;
  const source = await storage.getFileStream(image.key);
  await storage.uploadFileWithStream(bucketKey, source.Body as Readable, image.mimeType);

  const file = await FileModel.insertOne({
    hash: image.hash,
    size: image.size,
    mimeType: image.mimeType,
    bucketKey,
    status: initialFileStatus(image.mimeType),
    refCount: 0,
    userCount: 0,
  });
  const [error, document] = await tryFn(() =>
    DocumentsModel.insertOne({
      documentId: new mongoose.Types.ObjectId().toString(),
      fileExtension: extension,
      name: imageName(image.prompt, extension),
      fileId: file._id,
      source: "uploaded",
      mimeType: image.mimeType,
      userId,
      size: image.size,
      parentId: user.rootFolderId.toString(),
      type: "file",
    }),
  );
  if (error || !document) {
    await FileModel.deleteOne({ _id: file._id });
    await storage.deleteFileFromBucket(bucketKey).catch(() => {});
    throw error ?? AppError.internal();
  }

  await syncFileCounts(file._id);
  await generateThumbnailQueue.add("generateThumbnail", { fileId: file._id.toString() });
  await computeChecksumQueue.add("computeChecksum", { fileId: file._id.toString() });
  emitDocumentsAdded(userId, [document.documentId ?? ""]);
  return document.toObject();
};

export const saveChatImage = async (user: AuthUserType, { messageId, imageId }: SaveChatImageParams) => {
  const userId = user._id.toString();
  const message = await ChatMessageModel.findOne({ _id: messageId, userId, role: "assistant" }).select("blocks").lean();
  const image = ((message?.blocks ?? []) as ChatBlock[]).find(
    (block): block is ChatImageBlock => block.type === "image" && block.imageId === imageId,
  );
  if (!image) throw AppError.notFound("Image not found");

  const existing = await findSavedDocument(userId, image);
  if (existing?.documentId) {
    await markSaved(messageId, imageId, existing.documentId);
    return { document: existing, created: false };
  }

  await assertStorageQuota({ user, size: image.size });
  const document = await storeImage(user, image);
  await markSaved(messageId, imageId, document.documentId ?? "");
  return { document, created: true };
};
