import { useUploadStore } from "@/stores/use-upload-store";
import { Handler, HashWorkerReturnMessage } from "../types";
import { initiateFileUpload, stitchFile, uploadChunk } from "./apis";
import { getFileChunks } from "./utilitiy-functions";
import { UPLOAD_CHUNK_SIZE } from "@/lib/constants";

const MAX_HASHING_ONCE = 3;
const activeWorkers = new Map<string, Worker>();
const pendingHashQueue: {
  id: string;
  handler: FileSystemFileHandle;
  parentId?: string;
}[] = [];

const MAX_UPLOADING_ONCE = 2;
const activeUploading = new Map<string, AbortController>();
const pendingUploadQueue: {
  hash: string;
  handler: FileSystemFileHandle;
  parentId?: string;
}[] = [];

const MAX_CHUNK_UPLOAD_ONCE = 2;
const activeChunksUploadQueue: Promise<void>[] = [];

export const initUpload = async (parentId: string) => {
  const handlers = await window.showOpenFilePicker({ multiple: true });
  handlers.forEach((handler) => addFile({ handler, parentId }));
};
export const addFile = ({
  handler,
  parentId,
}: Handler & { parentId?: string }) => {
  const id = crypto.randomUUID();
  pendingHashQueue.push({ handler, id, parentId });
  useUploadStore
    .getState()
    .addFile({ id, handler, status: "hashing", progress: 0, speed: 0 });
  startHashing();
};

export const startHashing = async () => {
  if (activeWorkers.size === MAX_HASHING_ONCE || pendingHashQueue.length <= 0)
    return;
  const { handler, id, parentId } = pendingHashQueue.shift()!;
  const worker = new Worker(
    new URL(`@/workers/hash.worker.ts`, import.meta.url),
  );
  worker.postMessage({ handler });
  worker.onmessage = (e: MessageEvent<HashWorkerReturnMessage>) => {
    const { hash, progress } = e.data;
    if (hash) {
      worker.terminate();
      useUploadStore
        .getState()
        .updateFile({ id, progress, hash, status: "ready-to-upload" });
      pendingUploadQueue.push({ hash, handler, parentId });
      // addFileInDB({ handler, hash, status: "ready-to-upload" });
      startUploading();
      return;
    }
    useUploadStore.getState().updateFile({ id, progress, hash });
  };
  worker.onerror = (e) => {
    console.error(e);
  };
};

export const startUploading = async () => {
  if (
    activeUploading.size === MAX_UPLOADING_ONCE ||
    pendingUploadQueue.length <= 0
  )
    return;
  const { handler, hash, parentId } = pendingUploadQueue.shift()!;
  const file = await handler.getFile();
  const result = await initiateFileUpload({
    hash,
    file,
    parentId,
  });
  const totalChunks = Math.ceil(file.size / UPLOAD_CHUNK_SIZE);
  const status = result.status;
  if (status === "new") {
    const signedUrls = result.signedUrls;
    const parts = signedUrls.map((_, i) => i + 1);
    const chunks = getFileChunks({ file, missingChunks: parts });
    for (const { blob, index } of chunks) {
      const url = signedUrls[index];
      if (activeChunksUploadQueue.length >= MAX_CHUNK_UPLOAD_ONCE) {
        await Promise.race(activeChunksUploadQueue);
      }
      const uploadChunkFn = async () => {
        try {
          await uploadChunk({ url, blob });
        } catch (error) {
          console.log({ error });
        }
      };
      const uploadPromise = uploadChunkFn().finally(() => {
        const index = activeChunksUploadQueue.indexOf(uploadPromise);
        activeChunksUploadQueue.splice(index, 1);
      });
      activeChunksUploadQueue.push(uploadPromise);
    }
    await Promise.all(activeChunksUploadQueue);
  } else if (status === "progress") {
    const signedUrls = result.signedUrls;
    const uploadedPartsSet = new Set(
      result.uploadedParts.map((p) => p.partNumber),
    );

    const parts = new Set(Array.from({ length: totalChunks }, (_, i) => i + 1));
    const missingParts = Array.from(parts.difference(uploadedPartsSet));

    const chunks = getFileChunks({ file, missingChunks: missingParts });
    for (const { blob, index } of chunks) {
      const url = signedUrls[index];
      if (activeChunksUploadQueue.length >= MAX_CHUNK_UPLOAD_ONCE) {
        await Promise.race(activeChunksUploadQueue);
      }
      const uploadChunkFn = async () => {
        try {
          await uploadChunk({ url, blob });
        } catch (error) {
          console.log({ error });
        }
      };
      const uploadPromise = uploadChunkFn().finally(() => {
        const index = activeChunksUploadQueue.indexOf(uploadPromise);
        activeChunksUploadQueue.splice(index, 1);
      });
      activeChunksUploadQueue.push(uploadPromise);
    }
    await Promise.all(activeChunksUploadQueue);
    console.log("please process existing file");
  } else if (status === "exist") {
    console.log("file already exists and upload!");
  } else {
    console.log("file is uploaded complete it please");
  }
  if (!(status === "exist")) {
    await stitchFile({ uploadId: result.uploadId });
  }
  console.log("file upload complete");
};
