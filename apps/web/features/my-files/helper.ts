import { createSHA256 } from "hash-wasm";

export async function calculateFileSHA256(
  file: File,
  onProgress?: (progress: number) => void,
): Promise<string> {
  const hasher = await createSHA256();

  const CHUNK_SIZE = 10 * 1024 * 1024; // 10MB chunks
  let offset = 0;

  while (offset < file.size) {
    const chunk = file.slice(offset, offset + CHUNK_SIZE);
    const arrayBuffer = await chunk.arrayBuffer();
    hasher.update(new Uint8Array(arrayBuffer));

    offset += CHUNK_SIZE;
    if (onProgress) {
      const progress = Math.min(100, (offset / file.size) * 100);
      onProgress(progress);
    }
  }

  return hasher.digest("hex");
}
