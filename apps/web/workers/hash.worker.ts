import { UPLOAD_CHUNK_SIZE as CHUNK_SIZE } from "@/lib/constants";
import { createSHA256 } from "hash-wasm";

export type HashWorkerPayload =
  | { type: "hash"; fileHandler: FileSystemFileHandle; jobId: string }
  | { type: "cancel"; jobId: string };

interface HashWorkerResponseSuccess {
  status: "progress" | "complete" | "cancelled";
  jobId: string;
  file?: File;
  hash?: string;
  progress?: number;
}
interface HashWorkerResponseError {
  status: "error";
  jobId: string;
  error: string;
}
export type HashWorkerResponse =
  | HashWorkerResponseSuccess
  | HashWorkerResponseError;

const cancelled = new Set<string>();

self.onmessage = async function (event: MessageEvent<HashWorkerPayload>) {
  const data = event.data;

  if (data.type === "cancel") {
    cancelled.add(data.jobId);
    return;
  }

  const { fileHandler, jobId } = data;

  const bailIfCancelled = () => {
    if (!cancelled.has(jobId)) return false;
    cancelled.delete(jobId);
    self.postMessage({ status: "cancelled", jobId });
    return true;
  };

  try {
    const file = await fileHandler.getFile();
    const hasher = await createSHA256();

    let offset = 0;

    while (offset < file.size) {
      if (bailIfCancelled()) return;

      const chunk = file.slice(offset, offset + CHUNK_SIZE);
      const arrayBuffer = await chunk.arrayBuffer();
      hasher.update(new Uint8Array(arrayBuffer));

      offset += CHUNK_SIZE;
      const progress = Math.min(100, (offset / file.size) * 100);
      self.postMessage({ status: "progress", progress, jobId, file });
    }

    if (bailIfCancelled()) return;

    const hash = hasher.digest("hex");
    self.postMessage({
      status: "complete",
      hash,
      jobId,
      file,
    });
  } catch (error) {
    self.postMessage({
      status: "error",
      error: error instanceof Error ? error.message : String(error),
      jobId,
    });
  }
};
