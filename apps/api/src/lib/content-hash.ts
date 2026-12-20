import { createHash } from "node:crypto";
import { DOCUMENT_CHUNK_SIZE } from "../config/constants.js";

export const contentHashFromPartHashes = (partHashes: string[]) => {
  const hasher = createHash("sha256");
  for (const partHash of partHashes) hasher.update(Buffer.from(partHash, "hex"));
  return hasher.digest("hex");
};

export const createContentHasher = () => {
  const partHashes: string[] = [];
  let part = createHash("sha256");
  let partBytes = 0;

  const update = (chunk: Buffer) => {
    let offset = 0;
    while (offset < chunk.length) {
      const take = Math.min(chunk.length - offset, DOCUMENT_CHUNK_SIZE - partBytes);
      part.update(chunk.subarray(offset, offset + take));
      partBytes += take;
      offset += take;
      if (partBytes === DOCUMENT_CHUNK_SIZE) {
        partHashes.push(part.digest("hex"));
        part = createHash("sha256");
        partBytes = 0;
      }
    }
  };

  const digest = () => {
    if (partBytes > 0) partHashes.push(part.digest("hex"));
    return contentHashFromPartHashes(partHashes);
  };

  return { update, digest };
};

export const contentHashOf = (data: Buffer) => {
  const hasher = createContentHasher();
  hasher.update(data);
  return hasher.digest();
};
