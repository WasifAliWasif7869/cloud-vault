export interface DocumentAssets {
  thumbnail: { key: string } | null;
  original: { key: string; contentType: string | null } | null;
  hls: { prefix: string } | null;
}

export interface AssetTarget {
  key: string;
  contentType: string | null;
}

const VERSIONED_HLS = /^hls@([a-z0-9]+)\/(.+)$/;

const isSafeRelativePath = (path: string) =>
  path !== "" && path.split("/").every((segment) => segment !== "" && segment !== "." && segment !== "..");

export const parseAssetPath = (path: string, versionParam: string | null) => {
  const versioned = path.match(VERSIONED_HLS);
  if (!versioned) return { asset: path, version: versionParam ?? "" };
  const [, version = "", rest = ""] = versioned;
  return { asset: `hls/${rest}`, version };
};

export const resolveAssetKey = (assets: DocumentAssets, asset: string): AssetTarget | null => {
  if (asset === "original") return assets.original;
  if (asset === "thumbnail") return assets.thumbnail && { key: assets.thumbnail.key, contentType: null };
  if (!asset.startsWith("hls/") || !assets.hls) return null;

  const path = asset.slice("hls/".length);
  return isSafeRelativePath(path) ? { key: `${assets.hls.prefix}/${path}`, contentType: null } : null;
};
