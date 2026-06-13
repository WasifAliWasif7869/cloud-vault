/// <reference types="wicg-file-system-access" />
import { HashWorkerPayload, HashWorkerResponse } from "@/workers/hash.worker";
import { loadWorker } from "@/workers/loader";
import { create } from "zustand";

export interface SelectedFile {
  jobId: string;
  file: File;
  hash?: string;
  progress?: number;
  status: "progress" | "complete" | "error";
  fileHandler: FileSystemFileHandle;
}

interface FileStore {
  files: SelectedFile[];
  startUpload: () => Promise<void>;
  clear: () => void;
}

// The worker pool lives outside React state: it must persist across renders
// and navigations, and mutating it should never trigger a re-render.
const workerPool: Worker[] = [];

export const useFileStore = create<FileStore>((set, get) => {
  const updateFile = (jobId: string, patch: Partial<SelectedFile>) =>
    set((state) => ({
      files: state.files.map((f) =>
        f.jobId === jobId ? { ...f, ...patch } : f,
      ),
    }));

  const checkStatusAndTerminateWorkers = () => {
    const files = get().files;
    const isAllDone = files.every(
      (f) => f.status === "complete" || f.status === "error",
    );
    if (isAllDone) {
      workerPool.forEach((w) => w.terminate());
      workerPool.length = 0;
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
            updateFile(data.jobId, { status: "error" });
            checkStatusAndTerminateWorkers();
            break;
          case "progress":
            updateFile(data.jobId, { progress: data.progress });
            break;
          case "complete":
            updateFile(data.jobId, { hash: data.hash, status: "complete" });
            checkStatusAndTerminateWorkers();
            break;
        }
      };
      workerPool.push(worker);
    }
  };

  return {
    files: [],
    startUpload: async () => {
      const handlers = await window.showOpenFilePicker({ multiple: true });
      const initialState: SelectedFile[] = await Promise.all(
        handlers.map(async (handle) => ({
          file: await handle.getFile(),
          fileHandler: handle,
          jobId: crypto.randomUUID(),
          status: "progress" as const,
          progress: 0,
        })),
      );
      set({ files: initialState });

      ensureWorkers();
      initialState.forEach((item, i) => {
        const worker = workerPool[i % workerPool.length];
        const payload: HashWorkerPayload = {
          fileHandler: item.fileHandler,
          jobId: item.jobId,
        };
        worker.postMessage(payload);
      });
    },
    clear: () => set({ files: [] }),
  };
});
