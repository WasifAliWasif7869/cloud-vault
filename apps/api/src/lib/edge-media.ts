import { config } from "../config/index.js";

export type EdgeAsset = "original" | "thumbnail" | `hls/${string}`;

export const edgeMediaUrl = (documentId: string | null | undefined, asset: EdgeAsset, version?: Date | null) => {
  if (!documentId) return null;
  const base = `${config.mediaCdn.url}/d/${encodeURIComponent(documentId)}`;
  const tag = version ? version.getTime().toString(36) : null;
  if (asset.startsWith("hls/")) return `${base}/${tag ? `hls@${tag}` : "hls"}/${asset.slice("hls/".length)}`;
  return tag ? `${base}/${asset}?v=${tag}` : `${base}/${asset}`;
};
