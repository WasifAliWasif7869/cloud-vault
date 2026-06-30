import { useUploadStore } from "@/stores/use-upload-store";
import { Handler, HashWorkerReturnMessage } from "../types";
import { addFileInDB } from "./db";
import { initiateFileUpload } from "./apis";

const MAX_HASHING_ONCE = 3;
const activeWorkers = new Map<string, Worker>();
const pendingHashQueue: { id: string; handler: FileSystemFileHandle }[] = [];

const MAX_UPLOADING_ONCE = 2;
const activeUploading = new Map<string, AbortController>();
const pendingUploadQueue: { hash: string; handler: FileSystemFileHandle }[] =
  [];

export const initUpload = async () => {
  const handlers = await window.showOpenFilePicker({ multiple: true });
  handlers.forEach((handler) => addFile({ handler }));
};
export const addFile = ({ handler }: Handler) => {
  const id = crypto.randomUUID();
  pendingHashQueue.push({ handler, id });
  useUploadStore
    .getState()
    .addFile({ id, handler, status: "hashing", progress: 0, speed: 0 });
  startHashing();
};

export const startHashing = async () => {
  if (activeWorkers.size === MAX_HASHING_ONCE || pendingHashQueue.length <= 0)
    return;
  const { handler, id } = pendingHashQueue.shift()!;
  const worker = new Worker(
    new URL(`@/workers/hash.worker.ts`, import.meta.url),
  );
  worker.postMessage({ handler });
  worker.onmessage = (e: MessageEvent<HashWorkerReturnMessage>) => {
    const { hash, progress } = e.data;
    if (hash) {
      useUploadStore
        .getState()
        .updateFile({ id, progress, hash, status: "ready-to-upload" });
      pendingUploadQueue.push({ hash, handler });
      // addFileInDB({ handler, hash, status: "ready-to-upload" });
      startUploading();
      return;
    }
    useUploadStore.getState().updateFile({ id, progress, hash });
  };
};

export const startUploading = async () => {
  if (
    activeUploading.size === MAX_UPLOADING_ONCE ||
    pendingUploadQueue.length <= 0
  )
    return;
  const { handler, hash } = pendingUploadQueue.shift()!;
  const file = await handler.getFile();
  const { name, size } = file;
  const result = await initiateFileUpload({
    hash,
    size,
    name,
  });
  const status = result.status;
  if (status === "new") {
    const signedUrls = result.signedUrls;
  } else if (status === "progress") {
    console.log("please process existing file");
  } else if (status === "exist") {
    console.log("file already exists and upload!");
  } else {
    console.log("file is uploaded complete it please");
  }
};
