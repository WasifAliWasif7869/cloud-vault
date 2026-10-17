import { config } from "../config/index.js";

export type EdgeAsset = "original" | "thumbnail" | `hls/${string}`;

export const edgeMediaUrl = (documentId: string | null | undefined, asset: EdgeAsset, version?: Date | null) => {
  if (!config.mediaCdn || !documentId) return null;
  const base = `${config.mediaCdn.url}/d/${encodeURIComponent(documentId)}`;
  const tag = version ? version.getTime().toString(36) : null;
  // HLS playlists reference segments by relative URI, which drops the query string,
  // so the version has to live in the path for every segment to inherit it.
  if (asset.startsWith("hls/")) return `${base}/${tag ? `hls@${tag}` : "hls"}/${asset.slice("hls/".length)}`;
  return tag ? `${base}/${asset}?v=${tag}` : `${base}/${asset}`;
};
