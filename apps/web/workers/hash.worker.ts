import { createSHA256 } from "hash-wasm";

const CHUNK_SIZE = 10 * 1024 * 1024; // 10MB chunks

export interface HashWorkerPayload {
  fileHandler: FileSystemFileHandle;
  jobId: string;
}
interface HashWorkerResponseSuccess {
  status: "progress" | "complete";
  jobId: string;
  file: File;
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

self.onmessage = async function (event: MessageEvent<HashWorkerPayload>) {
  const { fileHandler, jobId } = event.data;

  try {
    const file = await fileHandler.getFile();
    const hasher = await createSHA256();

    let offset = 0;

    while (offset < file.size) {
      const chunk = file.slice(offset, offset + CHUNK_SIZE);
      const arrayBuffer = await chunk.arrayBuffer();
      hasher.update(new Uint8Array(arrayBuffer));

      offset += CHUNK_SIZE;
      const progress = Math.min(100, (offset / file.size) * 100);
      self.postMessage({ status: "progress", progress, jobId: jobId, file });
    }

    const hash = hasher.digest("hex");
    self.postMessage({
      status: "complete",
      hash,
      jobId: jobId,
      file,
    });
  } catch (error) {
    self.postMessage({
      status: "error",
      error: error instanceof Error ? error.message : String(error),
      jobId: jobId,
    });
  }
};
