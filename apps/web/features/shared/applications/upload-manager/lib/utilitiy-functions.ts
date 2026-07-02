import { UPLOAD_CHUNK_SIZE } from "@/lib/constants";

export function* getFileChunks({
  file,
  missingChunks,
}: {
  file: File;
  missingChunks: number[];
}) {
  let i = 0;
  for (const partNumber of missingChunks) {
    // part number is 1 based index so we need to subtract 1 to get the correct index
    const startByte = partNumber * UPLOAD_CHUNK_SIZE - UPLOAD_CHUNK_SIZE;
    const endByte = startByte + UPLOAD_CHUNK_SIZE;
    yield { blob: file.slice(startByte, endByte), index: i++ };
  }
}
