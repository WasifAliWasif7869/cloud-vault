import { createHash } from "node:crypto";
import { PassThrough, Readable } from "node:stream";
import type { ReadableStream as WebReadableStream } from "node:stream/web";
import mongoose from "mongoose";
import DocumentsModel from "../../../../db/models/documents.model.js";
import FileModel from "../../../../db/models/file.model.js";
import { AppError } from "../../../../lib/app-error.js";
import { generateUUID, tryFn } from "../../../../lib/global-functions.js";
import * as storage from "../../../../lib/storage.js";
import { getContainer } from "../../../../services/rbi-engine/container-manager.js";
import { workerFetch } from "../../../../services/rbi-engine/worker-client.js";
import { emitDocumentsAdded } from "../../../../types/socket.js";
import { assertStorageQuota, findOwnDocumentByHash, syncFileCounts } from "../../documents/files.shared.js";
import { generateThumbnailQueue } from "../../documents/queues/generate-thumbnail.js";

const extensionOf = (name: string) => (name.includes(".") ? (name.split(".").pop() ?? null) : null);

export const saveBrowserFile = async (user: AuthUserType, sessionId: string, path: string) => {
  const userId = user._id.toString();
  const container = getContainer(userId);
  if (!container) throw AppError.notFound("Browser session not found");

  const response = await workerFetch(
    container.workerUrl,
    `/sessions/${sessionId}/home/file?path=${encodeURIComponent(path)}`,
    { ownerId: userId },
  );
  if (!response.body) throw AppError.internal("The browser returned an empty file");

  const size = Number(response.headers.get("content-length") ?? 0);
  const name = decodeURIComponent(response.headers.get("x-file-name") ?? "") || "file";
  const source = Readable.fromWeb(response.body as WebReadableStream<Uint8Array>);

  const [quotaError] = await tryFn(() => assertStorageQuota({ user, size }));
  if (quotaError) {
    source.destroy();
    throw quotaError;
  }

  const extension = extensionOf(name);
  const bucketKey = `documents/${userId}/${generateUUID()}${extension ? `.${extension}` : ""}`;
  const hasher = createHash("sha256");
  const body = new PassThrough();
  body.on("data", (chunk: Buffer) => hasher.update(chunk));
  source.on("error", (error) => body.destroy(error));
  source.pipe(body);

  await storage.uploadFileWithStream(bucketKey, body);
  const hash = hasher.digest("hex");

  const existing = await findOwnDocumentByHash(userId, hash);
  if (existing) {
    await storage.deleteFileFromBucket(bucketKey).catch(() => {});
    return { status: "exist" as const, documentId: existing.documentId };
  }

  const mimeType = await storage.detectMimeTypeFromKey(bucketKey);
  const storedFile = await FileModel.insertOne({
    hash,
    size,
    mimeType,
    bucketKey,
    refCount: 0,
    userCount: 0,
  });

  const session = await mongoose.startSession();
  session.startTransaction();
  const [error, document] = await tryFn(async () => {
    const data = await DocumentsModel.insertOne(
      {
        documentId: new mongoose.Types.ObjectId().toString(),
        fileExtension: extension,
        name,
        fileId: storedFile._id,
        source: "uploaded",
        mimeType,
        userId,
        size,
        parentId: user.rootFolderId.toString(),
        type: "file",
      },
      { session },
    );
    await session.commitTransaction();
    await session.endSession();
    return data;
  });

  if (error || !document) {
    await session.abortTransaction();
    await session.endSession();
    await FileModel.deleteOne({ _id: storedFile._id });
    await storage.deleteFileFromBucket(bucketKey).catch(() => {});
    throw error ?? AppError.internal();
  }

  await syncFileCounts(storedFile._id);
  await generateThumbnailQueue.add("generateThumbnail", { fileId: storedFile._id.toString() });
  emitDocumentsAdded(userId, [document.documentId!]);

  return { status: "saved" as const, documentId: document.documentId };
};
