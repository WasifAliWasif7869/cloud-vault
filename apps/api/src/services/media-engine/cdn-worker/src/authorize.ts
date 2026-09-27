export interface DocumentAssets {
  thumbnail: { key: string } | null;
  original: { key: string; contentType: string | null } | null;
  hls: { prefix: string } | null;
  preview?: { key: string; contentType: string } | null;
}

export type Authorization =
  | { ok: true; assets: DocumentAssets }
  | { ok: false; status: 401 | 403 | 404 | 502; message: string };

const DECISION_TTL_SECONDS = 60;

const sha256 = async (value: string) => {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
};

const decisionCacheKey = async (sessionToken: string, userAgent: string, documentId: string) =>
  new Request(
    `https://edge-authz.internal/${await sha256(`${sessionToken}\n${userAgent}`)}/${encodeURIComponent(documentId)}`,
  );

export const authorizeDocument = async ({
  apiUrl,
  workerSecret,
  sessionToken,
  userAgent,
  documentId,
  ctx,
}: {
  apiUrl: string;
  workerSecret: string;
  sessionToken: string;
  userAgent: string;
  documentId: string;
  ctx: ExecutionContext;
}): Promise<Authorization> => {
  const cacheKey = await decisionCacheKey(sessionToken, userAgent, documentId);
  const cached = await caches.default.match(cacheKey);
  if (cached) return { ok: true, assets: await cached.json<DocumentAssets>() };

  let response: Response;
  try {
    response = await fetch(`${apiUrl}/api/v1/edge/documents/${encodeURIComponent(documentId)}`, {
      headers: {
        "X-Media-Worker-Secret": workerSecret,
        "X-Session-Token": sessionToken,
        "X-Client-User-Agent": userAgent,
      },
    });
  } catch {
    return { ok: false, status: 502, message: "Authorization service is unreachable" };
  }

  if (response.status === 401) return { ok: false, status: 401, message: "Session is invalid or expired" };
  if (response.status === 404) return { ok: false, status: 404, message: "Not found" };
  if (!response.ok) return { ok: false, status: 502, message: `Authorization failed (${response.status})` };

  const { assets } = await response.json<{ assets: DocumentAssets }>();
  ctx.waitUntil(
    caches.default.put(
      cacheKey,
      new Response(JSON.stringify(assets), {
        headers: { "Content-Type": "application/json", "Cache-Control": `max-age=${DECISION_TTL_SECONDS}` },
      }),
    ),
  );
  return { ok: true, assets };
};

export const resolveAssetKey = (assets: DocumentAssets, asset: string) => {
  if (asset === "original")
    return assets.original ? { key: assets.original.key, contentType: assets.original.contentType } : null;
  if (asset === "thumbnail") return assets.thumbnail ? { key: assets.thumbnail.key, contentType: null } : null;
  if (asset === "preview") return assets.preview ?? null;
  if (asset.startsWith("hls/") && assets.hls) {
    const path = asset.slice("hls/".length);
    if (!path || path.split("/").some((segment) => !segment || segment === "." || segment === "..")) return null;
    return { key: `${assets.hls.prefix}/${path}`, contentType: null };
  }
  return null;
};
