import { PassThrough, Readable } from "node:stream";
import type { ReadableStream as WebReadableStream } from "node:stream/web";
import mongoose from "mongoose";
import DocumentsModel from "../../../../db/models/documents.model.js";
import FileModel from "../../../../db/models/file.model.js";
import { AppError } from "../../../../lib/app-error.js";
import { createContentHasher } from "../../../../lib/content-hash.js";
import { generateUUID, tryFn } from "../../../../lib/global-functions.js";
import { logger } from "../../../../lib/logger.js";
import { checkStorageAlert } from "../../../../lib/notifications/storage-alert.js";
import * as storage from "../../../../lib/storage.js";
import { getContainer } from "../../../../services/rbi-engine/container-manager.js";
import { workerFetch } from "../../../../services/rbi-engine/worker-client.js";
import { type BrowserTransferPayload, emitBrowserTransfer, emitDocumentsAdded } from "../../../../types/socket.js";
import { findOwnDocumentByHash, initialFileStatus, syncFileCounts } from "../../documents/files.shared.js";
import { computeChecksumQueue } from "../../documents/queues/compute-checksum.js";
import { generateThumbnailQueue } from "../../documents/queues/generate-thumbnail.js";
import { finishTransfer, reserveTransfer, startTransfer } from "../browser-transfers.js";

const PROGRESS_INTERVAL_MS = 500;

const extensionOf = (name: string) => (name.includes(".") ? (name.split(".").pop() ?? null) : null);

interface TransferContext {
  user: AuthUserType;
  userId: string;
  transferId: string;
  signal: AbortSignal;
  source: Readable;
  name: string;
  size: number;
}

const resolveStoredFile = async (
  { user, userId, transferId, size }: TransferContext,
  bucketKey: string,
  hash: string,
) => {
  const existing = await findOwnDocumentByHash(userId, hash);
  const existingFile = existing?.fileId ? await FileModel.findById(existing.fileId).lean() : null;
  if (existingFile) {
    await storage.deleteFileFromBucket(bucketKey).catch(() => {});
    return { file: existingFile, reused: true };
  }

  await reserveTransfer(user, transferId, size);

  const mimeType = await storage.detectMimeTypeFromKey(bucketKey);
  const file = await FileModel.insertOne({
    hash,
    size,
    mimeType,
    bucketKey,
    status: initialFileStatus(mimeType),
    refCount: 0,
    userCount: 0,
  });
  return { file, reused: false };
};

const createDocument = async (context: TransferContext, bucketKey: string, hash: string) => {
  const { user, userId, name, size } = context;
  const { file, reused } = await resolveStoredFile(context, bucketKey, hash);

  const session = await mongoose.startSession();
  session.startTransaction();
  const [error, document] = await tryFn(async () => {
    const data = await DocumentsModel.insertOne(
      {
        documentId: new mongoose.Types.ObjectId().toString(),
        fileExtension: extensionOf(name),
        name,
        fileId: file._id,
        source: "uploaded",
        mimeType: file.mimeType,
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
    if (!reused) {
      await FileModel.deleteOne({ _id: file._id });
      await storage.deleteFileFromBucket(bucketKey).catch(() => {});
    }
    throw error ?? AppError.internal();
  }

  await syncFileCounts(file._id);
  if (!reused) {
    await generateThumbnailQueue.add("generateThumbnail", { fileId: file._id.toString() });
    await computeChecksumQueue.add("computeChecksum", { fileId: file._id.toString() });
  }
  emitDocumentsAdded(userId, [document.documentId!]);
  void checkStorageAlert(userId);
  return { status: "saved" as const, documentId: document.documentId ?? undefined };
};

const runTransfer = async (context: TransferContext) => {
  const { userId, transferId, signal, source, name, size } = context;
  const emit = (update: Pick<BrowserTransferPayload, "loaded" | "status"> & Partial<BrowserTransferPayload>) =>
    emitBrowserTransfer(userId, { transferId, name, total: size, ...update });

  const extension = extensionOf(name);
  const bucketKey = `documents/${userId}/${generateUUID()}${extension ? `.${extension}` : ""}`;
  const hasher = createContentHasher();
  const body = new PassThrough();
  let loaded = 0;
  let lastEmit = 0;

  body.on("data", (chunk: Buffer) => {
    hasher.update(chunk);
    loaded += chunk.length;
    if (loaded > size) {
      source.destroy(AppError.badRequest("The file changed while it was being saved"));
      return;
    }
    const now = Date.now();
    if (now - lastEmit < PROGRESS_INTERVAL_MS) return;
    lastEmit = now;
    emit({ loaded, status: "transferring" });
  });
  let sourceError: unknown = null;
  source.on("error", (error) => {
    sourceError = error;
    body.destroy(error);
  });
  signal.addEventListener("abort", () => source.destroy(new Error("cancelled")), { once: true });
  source.pipe(body);

  try {
    await storage.uploadFileWithStream(bucketKey, body);
    if (signal.aborted) throw new Error("cancelled");
    if (sourceError) throw sourceError;
    const result = await createDocument(context, bucketKey, hasher.digest());
    emit({ loaded: size, ...result });
  } catch (uploadError) {
    const error = sourceError ?? uploadError;
    await storage.deleteFileFromBucket(bucketKey).catch(() => {});
    if (signal.aborted) {
      emit({ loaded, status: "cancelled" });
      return;
    }
    logger.error({ err: error, transferId }, "Browser transfer failed");
    emit({
      loaded,
      status: "failed",
      error: error instanceof AppError ? error.message : "Could not save that file to CloudVault",
    });
  } finally {
    finishTransfer(transferId);
  }
};

export const saveBrowserFile = async (user: AuthUserType, sessionId: string, path: string) => {
  const userId = user._id.toString();
  const container = getContainer(userId);
  if (!container) throw AppError.notFound("Browser session not found");

  const { transferId, signal } = startTransfer(userId);
  const [fetchError, response] = await tryFn(() =>
    workerFetch(container.workerUrl, `/sessions/${sessionId}/home/file?path=${encodeURIComponent(path)}`, {
      ownerId: userId,
      signal,
    }),
  );
  if (fetchError || !response?.body) {
    finishTransfer(transferId);
    throw fetchError ?? AppError.internal("The browser returned an empty file");
  }

  const size = Number(response.headers.get("content-length") ?? Number.NaN);
  const name = decodeURIComponent(response.headers.get("x-file-name") ?? "") || "file";
  const source = Readable.fromWeb(response.body as WebReadableStream<Uint8Array>);

  const [quotaError] = await tryFn(async () => {
    if (!Number.isSafeInteger(size) || size < 0) throw AppError.badRequest("The browser did not report the file size");
    await reserveTransfer(user, transferId, size);
  });
  if (quotaError) {
    source.destroy();
    finishTransfer(transferId);
    throw quotaError;
  }

  void runTransfer({ user, userId, transferId, signal, source, name, size });
  return { transferId, name, size };
};
