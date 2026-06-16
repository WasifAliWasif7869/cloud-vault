/// <reference types="wicg-file-system-access" />
import { UPLOAD_CHUNK_SIZE } from "@/lib/constants";
import { saveUpload } from "@/lib/indexedDB";
import {
  initiateUpload,
  parseSignedUrlParts,
  type UploadPart,
} from "@/lib/upload-api";
import { HashWorkerPayload, HashWorkerResponse } from "@/workers/hash.worker";
import { loadWorker } from "@/workers/loader";
import { toast } from "sonner";
import { create } from "zustand";

export type FileStatus =
  | "hashing"
  | "uploading"
  | "complete"
  | "cancelled"
  | "error";

export interface SelectedFile {
  jobId: string;
  file: File;
  hash?: string;
  progress?: number;
  /** Throughput in bytes/sec, while actively hashing. */
  speed?: number;
  /** Signed URLs for the parts still missing on the backend (during upload). */
  parts?: UploadPart[];
  status: FileStatus;
  fileHandler: FileSystemFileHandle;
}

interface FileStore {
  files: SelectedFile[];
  startUpload: () => Promise<void>;
  cancelFile: (jobId: string) => void;
  removeFile: (jobId: string) => void;
  clearCompleted: () => void;
  clearCancelled: () => void;
}

// The worker pool lives outside React state: it must persist across renders
// and navigations, and mutating it should never trigger a re-render.
const workerPool: Worker[] = [];

// Which worker owns each job, so a cancel goes to the worker actually hashing it.
const jobWorker = new Map<string, Worker>();

// Per-job tick used to derive throughput from successive progress events.
// Kept outside React state — it's bookkeeping, not something the UI renders.
const lastTick = new Map<string, { time: number; progress: number }>();

export const useFileStore = create<FileStore>((set, get) => {
  const updateFile = (jobId: string, patch: Partial<SelectedFile>) =>
    set((state) => ({
      files: state.files.map((f) =>
        f.jobId === jobId ? { ...f, ...patch } : f,
      ),
    }));

  // Only a job still hashing accepts worker updates. Once it's cancelled (or
  // otherwise terminal), late progress/complete messages from chunks already in
  // flight must be ignored.
  const isHashing = (jobId: string) =>
    get().files.find((f) => f.jobId === jobId)?.status === "hashing";

  const checkStatusAndTerminateWorkers = () => {
    const isAllDone = get().files.every((f) => f.status !== "hashing");
    if (isAllDone) {
      workerPool.forEach((w) => w.terminate());
      workerPool.length = 0;
      jobWorker.clear();
    }
  };

  // After hashing, ask the backend for signed URLs of the missing parts, then
  // persist the handle + metadata to IndexedDB so the upload can resume later.
  const beginUpload = async (jobId: string) => {
    const f = get().files.find((x) => x.jobId === jobId);
    if (!f?.hash) return;

    const stillUploading = () =>
      get().files.find((x) => x.jobId === jobId)?.status === "uploading";

    const totalParts = Math.ceil(f.file.size / UPLOAD_CHUNK_SIZE);
    const mimeType = f.file.type || "application/octet-stream";

    try {
      const res = await initiateUpload({
        hash: f.hash,
        totalParts,
        filename: f.file.name,
        size: f.file.size,
        mimeType,
        parentId: null,
      });
      if (!stillUploading()) return; // cancelled/removed while awaiting
      if (!res.success) throw new Error(res.message || "Upload init failed");

      // Persist the handle + metadata + progress(0) so the upload survives reloads.
      await saveUpload({
        hash: f.hash,
        handler: f.fileHandler,
        progress: 0,
        filename: f.file.name,
        size: f.file.size,
        mimeType,
        parentId: null,
        totalParts,
      });
      if (!stillUploading()) return;

      // Keep the signed URLs in memory for the chunk-upload step.
      updateFile(jobId, { parts: parseSignedUrlParts(res.result ?? []) });
    } catch (error) {
      console.error("Upload init failed:", error);
      toast.error(
        error instanceof Error ? error.message : "Failed to start upload",
      );
      if (stillUploading()) updateFile(jobId, { status: "error" });
    }
  };

  const ensureWorkers = () => {
    if (workerPool.length > 0) return;
    const poolSize = navigator.hardwareConcurrency || 2;
    for (let i = 0; i < poolSize; i++) {
      const worker = loadWorker("hash");
      if (!worker) continue;
      worker.onmessage = (event: MessageEvent<HashWorkerResponse>) => {
        const data = event.data;
        switch (data.status) {
          case "error":
            console.error("Hashing failed: ", data.error);
            lastTick.delete(data.jobId);
            updateFile(data.jobId, { status: "error", speed: undefined });
            checkStatusAndTerminateWorkers();
            break;
          case "cancelled":
            lastTick.delete(data.jobId);
            updateFile(data.jobId, { status: "cancelled", speed: undefined });
            checkStatusAndTerminateWorkers();
            break;
          case "progress": {
            if (!isHashing(data.jobId)) break;
            const f = get().files.find((f) => f.jobId === data.jobId);
            const prev = lastTick.get(data.jobId);
            const now = Date.now();
            let speed: number | undefined;
            if (f && prev && data.progress !== undefined) {
              const dt = (now - prev.time) / 1000;
              const dBytes =
                ((data.progress - prev.progress) / 100) * f.file.size;
              if (dt > 0 && dBytes > 0) speed = dBytes / dt;
            }
            lastTick.set(data.jobId, {
              time: now,
              progress: data.progress ?? 0,
            });
            updateFile(data.jobId, { progress: data.progress, speed });
            break;
          }
          case "complete":
            lastTick.delete(data.jobId);
            if (!isHashing(data.jobId)) break;
            // Hashing done → move to uploading and kick off the upload flow.
            updateFile(data.jobId, {
              hash: data.hash,
              status: "uploading",
              progress: 0,
              speed: undefined,
            });
            checkStatusAndTerminateWorkers();
            beginUpload(data.jobId);
            break;
        }
      };
      workerPool.push(worker);
    }
  };

  return {
    files: [],
    cancelFile: (jobId) => {
      const file = get().files.find((f) => f.jobId === jobId);
      if (file?.status !== "hashing" && file?.status !== "uploading") return;

      if (file.status === "hashing") {
        // Tell the worker to skip this job; the loop bails between chunks and
        // echoes back a "cancelled" status. Mark it now for instant feedback.
        const payload: HashWorkerPayload = { type: "cancel", jobId };
        const worker = jobWorker.get(jobId);
        if (worker) worker.postMessage(payload);
        else workerPool.forEach((w) => w.postMessage(payload));
      }

      lastTick.delete(jobId);
      updateFile(jobId, { status: "cancelled", speed: undefined });
      checkStatusAndTerminateWorkers();
    },
    removeFile: (jobId) => {
      lastTick.delete(jobId);
      jobWorker.delete(jobId);
      set((state) => ({
        files: state.files.filter((f) => f.jobId !== jobId),
      }));
    },
    clearCompleted: () =>
      set((state) => ({
        files: state.files.filter((f) => f.status !== "complete"),
      })),
    clearCancelled: () =>
      set((state) => ({
        files: state.files.filter((f) => f.status !== "cancelled"),
      })),
    startUpload: async () => {
      const handlers = await window.showOpenFilePicker({ multiple: true });
      const initialState: SelectedFile[] = await Promise.all(
        handlers.map(async (handle) => ({
          file: await handle.getFile(),
          fileHandler: handle,
          jobId: crypto.randomUUID(),
          status: "hashing" as const,
          progress: 0,
        })),
      );
      lastTick.clear();
      jobWorker.clear();
      set({ files: initialState });

      ensureWorkers();
      initialState.forEach((item, i) => {
        const worker = workerPool[i % workerPool.length];
        jobWorker.set(item.jobId, worker);
        const payload: HashWorkerPayload = {
          type: "hash",
          fileHandler: item.fileHandler,
          jobId: item.jobId,
        };
        worker.postMessage(payload);
      });
    },
  };
});
