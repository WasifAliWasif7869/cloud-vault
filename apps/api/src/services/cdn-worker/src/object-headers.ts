export const BROWSER_CACHE_CONTROL = "private, max-age=86400, immutable";
export const EDGE_CACHE_CONTROL = "public, max-age=31536000, immutable";

const FALLBACK_CONTENT_TYPE = "application/octet-stream";
const ACTIVE_CONTENT = /^(text\/html|application\/xhtml|image\/svg|text\/xml|application\/xml)/;

const CONTENT_TYPES: Record<string, string> = {
  m3u8: "application/vnd.apple.mpegurl",
  ts: "video/mp2t",
  vtt: "text/vtt",
  webp: "image/webp",
  jpg: "image/jpeg",
  pdf: "application/pdf",
};

const contentTypeFor = (key: string, grantedType: string | null, storedType: string | null) =>
  grantedType ?? CONTENT_TYPES[key.split(".").pop() ?? ""] ?? storedType ?? FALLBACK_CONTENT_TYPE;

export const objectHeaders = (object: R2Object, key: string, grantedType: string | null) => {
  const headers = new Headers();
  object.writeHttpMetadata(headers);

  const storedType = headers.get("Content-Type");
  if (!storedType || storedType === FALLBACK_CONTENT_TYPE) {
    headers.set("Content-Type", contentTypeFor(key, grantedType, storedType));
  }
  if (ACTIVE_CONTENT.test(headers.get("Content-Type") ?? "")) {
    headers.set("Content-Security-Policy", "sandbox");
  }

  headers.set("ETag", object.httpEtag);
  headers.set("Accept-Ranges", "bytes");
  headers.set("X-Content-Type-Options", "nosniff");
  headers.set("Cache-Control", BROWSER_CACHE_CONTROL);
  return headers;
};
