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

self.onmessage = async function (
  event: MessageEvent<{ handler: FileSystemFileHandle }>,
) {
  const handler = event.data.handler;

  try {
    const file = await handler.getFile();
    const fileHasher = await createSHA256();
    const partHasher = await createSHA256();
    const partHashes: string[] = [];

    let offset = 0;

    while (offset < file.size) {
      const chunk = file.slice(offset, offset + CHUNK_SIZE);
      const arrayBuffer = await chunk.arrayBuffer();
      partHasher.init();
      partHasher.update(new Uint8Array(arrayBuffer));
      const partDigest = partHasher.digest("binary");
      fileHasher.update(partDigest);
      partHashes.push(
        Array.from(partDigest, (byte) => byte.toString(16).padStart(2, "0")).join(""),
      );
      offset += CHUNK_SIZE;
      const progress = Math.min(100, (offset / file.size) * 100);
      self.postMessage({ hash: null, progress });
    }

    const hash = fileHasher.digest("hex");
    self.postMessage({
      hash,
      partHashes,
      progress: 100,
    });
  } catch (error) {
    self.postMessage({
      status: "error",
      error: error instanceof Error ? error.message : String(error),
    });
  }
};
