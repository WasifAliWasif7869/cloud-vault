import { Handler } from "@/features/shared/applications/upload-manager/types";
import { UPLOAD_CHUNK_SIZE as CHUNK_SIZE } from "@/lib/constants";
import { createSHA256 } from "hash-wasm";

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

self.onmessage = async function (event: MessageEvent<Handler>) {
  const handler = event.data.handler;

  try {
    const file = await handler.getFile();
    const hasher = await createSHA256();

    let offset = 0;

    while (offset < file.size) {
      const chunk = file.slice(offset, offset + CHUNK_SIZE);
      const arrayBuffer = await chunk.arrayBuffer();
      hasher.update(new Uint8Array(arrayBuffer));
      offset += CHUNK_SIZE;
      const progress = Math.min(100, (offset / file.size) * 100);
      self.postMessage({ hash: null, progress });
    }

    const hash = hasher.digest("hex");
    self.postMessage({
      hash,
      progress: 100,
    });
  } catch (error) {
    self.postMessage({
      status: "error",
      error: error instanceof Error ? error.message : String(error),
    });
  }
};
