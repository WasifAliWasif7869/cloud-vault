import { UPLOAD_CHUNK_SIZE } from "@/lib/constants";
import { fileTypeFromBlob } from "file-type";

const MIME_DETECTION_BYTES = 4100;

export const getMimeType = async (file: File) => {
  const result = await fileTypeFromBlob(file.slice(0, MIME_DETECTION_BYTES));
  return result?.mime ?? file.type;
};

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
