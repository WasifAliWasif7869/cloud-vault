import { UPLOAD_CHUNK_SIZE } from "@/lib/constants";
import { useUploadStore } from "@/stores/use-upload-store";
import { isAxiosError, isCancel } from "axios";
import pLimit from "p-limit";
import { toast } from "sonner";
import {
  FileHashes,
  HashWorkerReturnMessage,
  StatusEnum,
  UploadJobRecord,
} from "../types";
import {
  getDriveUploadedBytes,
  initiateFileUpload,
  signUploadParts,
  stitchFile,
  terminateUpload,
  uploadChunk,
  uploadDriveChunk,
} from "./apis";
import {
  deleteUploadJobFromDB,
  getAllUploadJobsFromDB,
  getUploadJobByHashFromDB,
  getUploadJobFromDB,
  saveUploadJobInDB,
  updateUploadJobInDB,
} from "./db";
import { getFileChunks } from "./utility-functions";

const hashLimit = pLimit(3);
const uploadLimit = pLimit(2);
const CHUNKS_PER_FILE = 2;
const SIGNED_PARTS_PER_BATCH = 4;

const activeControllers = new Map<string, AbortController>();
const sessionJobs = new Map<
  string,
  {
    handler: FileSystemFileHandle;
    parentId?: string;
    source?: string;
    connectorId?: string;
    documentId?: string;
  }
>();

const QUEUED_STATUSES: StatusEnum[] = ["hashing", "uploading", "paused"];

export const getQueuedBytes = () =>
  useUploadStore
    .getState()
    .files.filter(
      (file) =>
        file.source !== "drive" &&
        file.tag !== "already-exists" &&
        QUEUED_STATUSES.includes(file.status),
    )
    .reduce((total, file) => total + file.size, 0);

const isAbortError = (error: unknown) =>
  isCancel(error) ||
  (error instanceof DOMException && error.name === "AbortError");

const getDriveFileId = (data: unknown) =>
  (data as { id?: string } | null | undefined)?.id;

const discardNewEntry = (id: string) => {
  activeControllers.delete(id);
  sessionJobs.delete(id);
  useUploadStore.getState().removeFile(id);
};

const storedHashes = (job?: UploadJobRecord): FileHashes | undefined =>
  job?.hash && job.partHashes
    ? { hash: job.hash, partHashes: job.partHashes }
    : undefined;

const continueExistingJob = (
  job: UploadJobRecord,
  handler: FileSystemFileHandle,
) => {
  if (activeControllers.has(job.id)) return;

  const { files, restoreFile, updateFile } = useUploadStore.getState();

  if (files.some((f) => f.id === job.id)) {
    updateFile({
      id: job.id,
      status: "uploading",
      progress: job.progress,
      hash: job.hash,
      tag: "waiting",
    });
  } else {
    restoreFile({
      id: job.id,
      name: job.name,
      size: job.size,
      mimeType: job.mimeType,
      status: "uploading",
      progress: job.progress,
      speed: 0,
      hash: job.hash,
      source: job.source,
      tag: "waiting",
    });
  }

  sessionJobs.set(job.id, {
    handler,
    parentId: job.parentId,
    source: job.source,
    connectorId: job.connectorId,
    documentId: job.documentId,
  });
  updateUploadJobInDB(job.id, { status: "uploading" });

  startProcessing(
    job.id,
    handler,
    job.parentId,
    job.source,
    job.connectorId,
    storedHashes(job),
  );
};

const ensureReadPermission = async (handler: FileSystemFileHandle) => {
  if ((await handler.queryPermission()) === "granted") return true;
  return (await handler.requestPermission()) === "granted";
};

export interface UploadEntry {
  handler: FileSystemFileHandle;
  file: File;
}

const toUploadEntries = (handlers: FileSystemFileHandle[]) =>
  Promise.all(
    handlers.map(async (handler) => ({
      handler,
      file: await handler.getFile(),
    })),
  );

export const pickUploadFiles = async (): Promise<UploadEntry[]> => {
  try {
    return toUploadEntries(await window.showOpenFilePicker({ multiple: true }));
  } catch (error) {
    if (isAbortError(error)) return [];
    throw error;
  }
};

export const readDroppedFiles = async (dataTransfer: DataTransfer) => {
  const pending = [...dataTransfer.items]
    .filter((item) => item.kind === "file")
    .map((item) => item.getAsFileSystemHandle());
  const handles = (await Promise.all(pending)).filter(
    (handle): handle is FileSystemHandle => handle !== null,
  );
  const files = handles.filter(
    (handle): handle is FileSystemFileHandle => handle.kind === "file",
  );
  return {
    entries: await toUploadEntries(files),
    skippedFolders: handles.length - files.length,
  };
};

export const queueUploads = async (
  entries: UploadEntry[],
  parentId: string | undefined,
  source: string,
  connectorId?: string,
  availableBytes?: number,
) => {
  let remaining =
    availableBytes === undefined
      ? Number.POSITIVE_INFINITY
      : availableBytes - getQueuedBytes();
  const rejected: string[] = [];

  for (const { handler, file } of entries) {
    if (file.size > remaining) {
      rejected.push(file.name);
      continue;
    }
    remaining -= file.size;

    const id = crypto.randomUUID();
    sessionJobs.set(id, { handler, parentId, source, connectorId });
    useUploadStore.getState().addFile({
      id,
      handler,
      status: "hashing",
      progress: 0,
      speed: 0,
      source,
    });

    startProcessing(id, handler, parentId, source, connectorId);
  }

  if (rejected.length) {
    toast.error(
      rejected.length === 1
        ? `"${rejected[0]}" does not fit in your remaining storage.`
        : `${rejected.length} files do not fit in your remaining storage.`,
    );
  }
};

export const restoreUploads = async () => {
  const jobs = await getAllUploadJobsFromDB();
  const { files, restoreFile } = useUploadStore.getState();

  jobs.forEach((job) => {
    if (files.some((f) => f.id === job.id)) return;
    restoreFile({
      id: job.id,
      name: job.name,
      size: job.size,
      mimeType: job.mimeType,
      status: "paused",
      progress: job.progress,
      speed: 0,
      hash: job.hash,
      source: job.source,
    });
  });
};

const startProcessing = (
  id: string,
  handler: FileSystemFileHandle,
  parentId?: string,
  source?: string,
  connectorId?: string,
  existingHashes?: FileHashes,
) => {
  const controller = new AbortController();
  activeControllers.set(id, controller);

  if (existingHashes) {
    uploadLimit(() =>
      processUpload(
        id,
        handler,
        existingHashes,
        parentId,
        source,
        connectorId,
        controller.signal,
      ),
    );
    return;
  }

  hashLimit(() =>
    processHash(id, handler, parentId, source, connectorId, controller.signal),
  );
};

const processHash = (
  id: string,
  handler: FileSystemFileHandle,
  parentId: string | undefined,
  source: string | undefined,
  connectorId: string | undefined,
  signal: AbortSignal,
): Promise<void> => {
  return new Promise((resolve) => {
    if (signal.aborted) return resolve();

    const worker = new Worker(
      new URL(`@/workers/hash.worker.ts`, import.meta.url),
    );

    signal.addEventListener("abort", () => {
      worker.terminate();
      resolve();
    });

    worker.postMessage({ handler });

    worker.onmessage = async (e: MessageEvent<HashWorkerReturnMessage>) => {
      const { hash, partHashes, progress } = e.data;

      if (hash && partHashes) {
        worker.terminate();
        if (signal.aborted) return resolve();

        const files = useUploadStore.getState().files;
        const file = files.find((f) => f.id === id);
        const isAlreadyRunning = files.some(
          (f) => f.id !== id && f.hash === hash && activeControllers.has(f.id),
        );

        useUploadStore.getState().updateFile({
          id,
          progress: 0,
          hash,
          status: "uploading",
          tag: "waiting",
        });

        const existingJob = isAlreadyRunning
          ? undefined
          : await getUploadJobByHashFromDB(hash, id);

        if (isAlreadyRunning || existingJob) {
          discardNewEntry(id);
          if (existingJob) continueExistingJob(existingJob, handler);
          resolve();
          return;
        }

        if (signal.aborted) {
          useUploadStore
            .getState()
            .updateFile({ id, status: "paused", speed: 0, tag: undefined });
          resolve();
          return;
        }

        await saveUploadJobInDB({
          id,
          handler,
          hash,
          partHashes,
          parentId,
          source,
          connectorId,
          status: "uploading",
          progress: 0,
          name: file?.name ?? "",
          size: file?.size ?? 0,
          mimeType: file?.mimeType ?? "",
        });

        uploadLimit(() =>
          processUpload(
            id,
            handler,
            { hash, partHashes },
            parentId,
            source,
            connectorId,
            signal,
          ),
        );
        resolve();
      } else {
        useUploadStore.getState().updateFile({ id, progress, hash });
      }
    };

    worker.onerror = (e) => {
      console.error(e);
      worker.terminate();
      useUploadStore.getState().updateFile({ id, status: "error" });
      resolve();
    };
  });
};

const processUpload = async (
  id: string,
  handler: FileSystemFileHandle,
  { hash, partHashes }: FileHashes,
  parentId: string | undefined,
  source: string | undefined,
  connectorId: string | undefined,
  signal: AbortSignal,
) => {
  if (signal.aborted) return;
  useUploadStore
    .getState()
    .updateFile({ id, status: "uploading", tag: undefined });

  try {
    const file = await handler.getFile();
    const result = await initiateFileUpload({
      hash,
      partHashes,
      file,
      parentId,
      source,
      connectorId,
    });

    if (result.status !== "exist") {
      const isCancelled = !useUploadStore
        .getState()
        .files.some((f) => f.id === id);
      if (isCancelled) {
        await terminateUpload(result.id);
        return;
      }
      const existing = sessionJobs.get(id);
      if (existing) sessionJobs.set(id, { ...existing, documentId: result.id });
      await updateUploadJobInDB(id, { documentId: result.id });
    }

    if (signal.aborted) return;

    if (result.source === "drive") {
      if (result.status === "exist") {
        useUploadStore.getState().updateFile({
          id,
          status: "completed",
          progress: 100,
          speed: 0,
          tag: "already-exists",
        });
        activeControllers.delete(id);
        deleteUploadJobFromDB(id);
        return;
      }

      await processDriveUpload(
        id,
        file,
        result.sessionUrl,
        result.id,
        result.status,
        signal,
      );
      return;
    }

    const totalChunks = Math.ceil(file.size / UPLOAD_CHUNK_SIZE);
    const status = result.status;

    if (status === "new" || status === "progress") {
      const allParts = new Set(
        Array.from({ length: totalChunks }, (_, i) => i + 1),
      );
      const uploadedParts = new Set(
        status === "progress"
          ? result.uploadedParts.map((p) => Number(p.partNumber))
          : [],
      );
      const missingParts = Array.from(allParts.difference(uploadedParts));

      const chunkLimit = pLimit(CHUNKS_PER_FILE);

      const alreadyUploadedBytes =
        (totalChunks - missingParts.length) * UPLOAD_CHUNK_SIZE;
      const chunkLoadedBytes = new Map<number, number>();
      let lastBytes = alreadyUploadedBytes;
      let lastTime = performance.now();

      const reportProgress = () => {
        const loaded =
          alreadyUploadedBytes +
          chunkLoadedBytes.values().reduce((sum, bytes) => sum + bytes, 0);
        const now = performance.now();
        const elapsedMs = now - lastTime;
        if (elapsedMs < 500) return;

        const speed = ((loaded - lastBytes) / elapsedMs) * 1000;
        lastBytes = loaded;
        lastTime = now;
        useUploadStore.getState().updateFile({
          id,
          progress: Math.min(100, (loaded / file.size) * 100),
          speed,
        });
      };

      for (
        let start = 0;
        start < missingParts.length && !signal.aborted;
        start += SIGNED_PARTS_PER_BATCH
      ) {
        const batch = missingParts.slice(start, start + SIGNED_PARTS_PER_BATCH);
        const signedParts = new Map(
          (await signUploadParts(result.id, batch)).map((part) => [
            part.partNumber,
            part,
          ]),
        );
        const chunks = getFileChunks({ file, missingChunks: batch });

        const uploadPromises = chunks.map(({ blob, partNumber }) =>
          chunkLimit(async () => {
            if (signal.aborted) return;
            const signed = signedParts.get(partNumber);
            if (!signed) throw new Error(`Part ${partNumber} was not signed`);
            try {
              await uploadChunk({
                url: signed.url,
                headers: signed.headers,
                blob,
                signal,
                onUploadProgress: (event) => {
                  chunkLoadedBytes.set(partNumber, event.loaded);
                  reportProgress();
                },
              });
            } catch (error) {
              if (isAbortError(error)) return;
              throw error;
            }
          }),
        );

        await Promise.all(uploadPromises);
      }
    }

    if (!signal.aborted) {
      if (status !== "exist") {
        await stitchFile({ documentId: result.id });
      }
      useUploadStore.getState().updateFile({
        id,
        status: "completed",
        progress: 100,
        speed: 0,
        tag: status === "exist" ? "already-exists" : undefined,
      });
      activeControllers.delete(id);
      deleteUploadJobFromDB(id);
    }
  } catch (error) {
    if (isAbortError(error)) return;
    console.error(error);
    const message = isAxiosError<BaseApiResponse>(error)
      ? error.response?.data.message
      : undefined;
    if (message) toast.error(message);
    useUploadStore.getState().updateFile({ id, status: "error", speed: 0 });
    updateUploadJobInDB(id, { status: "error" });
  }
};

const processDriveUpload = async (
  id: string,
  file: File,
  sessionUrl: string,
  documentId: string,
  status: "new" | "progress",
  signal: AbortSignal,
) => {
  const total = file.size;
  let uploaded = 0;
  let driveFileId: string | undefined;

  if (status === "progress") {
    const probe = await getDriveUploadedBytes({
      sessionUrl,
      size: total,
      signal,
    });
    uploaded = probe.uploaded;
    driveFileId = getDriveFileId(probe.data);
  }
  if (signal.aborted) return;

  let lastBytes = uploaded;
  let lastTime = performance.now();

  const reportProgress = (loaded: number) => {
    const now = performance.now();
    const elapsedMs = now - lastTime;
    if (elapsedMs < 500) return;

    const speed = ((loaded - lastBytes) / elapsedMs) * 1000;
    lastBytes = loaded;
    lastTime = now;
    useUploadStore.getState().updateFile({
      id,
      progress: Math.min(100, (loaded / total) * 100),
      speed,
    });
  };

  while (uploaded < total) {
    if (signal.aborted) return;

    const blob = file.slice(uploaded, uploaded + UPLOAD_CHUNK_SIZE);
    const start = uploaded;

    const result = await uploadDriveChunk({
      sessionUrl,
      blob,
      start,
      total,
      signal,
      onUploadProgress: (event) => reportProgress(start + event.loaded),
    });

    if (result.completed) driveFileId = getDriveFileId(result.data);
    uploaded += blob.size;
  }

  if (signal.aborted) return;

  driveFileId ??= (await getUploadJobFromDB(id))?.driveFileId;
  if (driveFileId) await updateUploadJobInDB(id, { driveFileId });

  await stitchFile({ documentId, driveFileId });
  useUploadStore.getState().updateFile({
    id,
    status: "completed",
    progress: 100,
    speed: 0,
  });
  activeControllers.delete(id);
  deleteUploadJobFromDB(id);
};

export const pauseUpload = (id: string) => {
  const controller = activeControllers.get(id);
  if (!controller) return;

  controller.abort();
  activeControllers.delete(id);
  useUploadStore
    .getState()
    .updateFile({ id, status: "paused", speed: 0, tag: undefined });

  const file = useUploadStore.getState().files.find((f) => f.id === id);
  updateUploadJobInDB(id, { status: "paused", progress: file?.progress ?? 0 });
};

export const resumeUpload = async (id: string) => {
  const fileState = useUploadStore.getState().files.find((f) => f.id === id);
  if (!fileState || fileState.status !== "paused") return;

  const job = await getUploadJobFromDB(id);
  const handler = job?.handler ?? sessionJobs.get(id)?.handler;
  const parentId = job?.parentId ?? sessionJobs.get(id)?.parentId;
  const source = job?.source ?? sessionJobs.get(id)?.source;
  const connectorId = job?.connectorId ?? sessionJobs.get(id)?.connectorId;
  const documentId = job?.documentId ?? sessionJobs.get(id)?.documentId;
  if (!handler || !(await ensureReadPermission(handler))) return;

  const hashes = storedHashes(job);
  sessionJobs.set(id, { handler, parentId, source, connectorId, documentId });
  useUploadStore.getState().updateFile({
    id,
    status: hashes ? "uploading" : "hashing",
    progress: hashes ? (job?.progress ?? 0) : 0,
    hash: hashes?.hash,
    tag: hashes ? "waiting" : undefined,
  });

  startProcessing(id, handler, parentId, source, connectorId, hashes);
};

export const cancelUpload = async (id: string) => {
  const isCompleted =
    useUploadStore.getState().files.find((f) => f.id === id)?.status ===
    "completed";

  activeControllers.get(id)?.abort();
  activeControllers.delete(id);

  const documentId =
    sessionJobs.get(id)?.documentId ??
    (await getUploadJobFromDB(id))?.documentId;

  sessionJobs.delete(id);
  useUploadStore.getState().removeFile(id);
  deleteUploadJobFromDB(id);

  if (documentId && !isCompleted) {
    terminateUpload(documentId).catch((error: unknown) => console.error(error));
  }
};
