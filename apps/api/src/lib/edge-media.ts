import { config } from "../config/index.js";

export type EdgeAsset = "original" | "thumbnail" | "preview" | `hls/${string}`;

export const edgeMediaUrl = (documentId: string | null | undefined, asset: EdgeAsset, version?: Date | null) => {
  if (!config.mediaCdn || !documentId) return null;
  const url = `${config.mediaCdn.url}/d/${encodeURIComponent(documentId)}/${asset}`;
  return version ? `${url}?v=${version.getTime().toString(36)}` : url;
};
