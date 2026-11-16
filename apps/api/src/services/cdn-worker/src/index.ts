import { authorizeDocument, resolveAssetKey } from "./authorize";

interface Env {
  BUCKET: R2Bucket;
  API_URL: string;
  MEDIA_WORKER_SECRET: string;
  ALLOWED_ORIGINS: string;
}

const SESSION_COOKIE = "sid";
const MAX_EDGE_CACHE_BYTES = 100 * 1024 * 1024;
const DOCUMENT_PATH = /^\/d\/([^/]+)\/(.+)$/;
const SESSION_TOKEN = /^[a-f0-9]{64}$/;
const VERSIONED_HLS = /^hls@([a-z0-9]+)\/(.+)$/;
const ACTIVE_CONTENT = /^(text\/html|application\/xhtml|image\/svg|text\/xml|application\/xml)/;

const CONTENT_TYPES: Record<string, string> = {
  m3u8: "application/vnd.apple.mpegurl",
  ts: "video/mp2t",
  vtt: "text/vtt",
  webp: "image/webp",
  jpg: "image/jpeg",
  pdf: "application/pdf",
};

const corsHeaders = (request: Request, env: Env) => {
  const origin = request.headers.get("Origin");
  const allowed = env.ALLOWED_ORIGINS.split(",").map((value) => value.trim());
  const headers = new Headers({ Vary: "Origin" });
  if (origin && allowed.includes(origin)) {
    headers.set("Access-Control-Allow-Origin", origin);
    headers.set("Access-Control-Allow-Credentials", "true");
    headers.set("Access-Control-Expose-Headers", "Content-Length, Content-Range, Accept-Ranges, ETag");
  }
  return headers;
};

const respond = (
  request: Request,
  env: Env,
  body: BodyInit | null,
  init: ResponseInit & { headers?: Headers } = {},
) => {
  const headers = corsHeaders(request, env);
  for (const [name, value] of init.headers ?? []) headers.set(name, value);
  return new Response(body, { ...init, headers });
};

const readCookie = (request: Request, name: string) =>
  request.headers
    .get("Cookie")
    ?.split(";")
    .map((part) => part.trim().split("="))
    .find(([key]) => key === name)?.[1];

const objectHeaders = (object: R2Object, key: string, grantedType?: string | null) => {
  const headers = new Headers();
  object.writeHttpMetadata(headers);
  const storedType = headers.get("Content-Type");
  if (!storedType || storedType === "application/octet-stream") {
    headers.set(
      "Content-Type",
      grantedType ?? CONTENT_TYPES[key.split(".").pop() ?? ""] ?? storedType ?? "application/octet-stream",
    );
  }
  if (ACTIVE_CONTENT.test(headers.get("Content-Type") ?? "")) {
    headers.set("Content-Security-Policy", "sandbox");
  }
  headers.set("ETag", object.httpEtag);
  headers.set("Accept-Ranges", "bytes");
  headers.set("X-Content-Type-Options", "nosniff");
  headers.set("Cache-Control", "private, max-age=86400, immutable");
  return headers;
};

const serveObject = async (
  request: Request,
  env: Env,
  ctx: ExecutionContext,
  key: string,
  grantedType?: string | null,
  version = new URL(request.url).searchParams.get("v") ?? "",
) => {
  const cache = caches.default;
  const cacheKey = new Request(new URL(`/_cache/${key}?v=${encodeURIComponent(version)}`, request.url).toString());
  const isRange = request.headers.has("Range");

  if (!isRange) {
    const cached = await cache.match(cacheKey);
    if (cached) {
      const headers = new Headers(cached.headers);
      headers.set("Cache-Control", "private, max-age=86400, immutable");
      headers.set("X-Edge-Cache", "HIT");
      if (request.headers.get("If-None-Match") === cached.headers.get("ETag")) {
        return respond(request, env, null, { status: 304, headers });
      }
      return respond(request, env, request.method === "HEAD" ? null : cached.body, { status: 200, headers });
    }
  }

  const object = await env.BUCKET.get(key, { range: request.headers, onlyIf: request.headers });
  if (!object) return respond(request, env, "Not found", { status: 404 });

  const headers = objectHeaders(object, key, grantedType);
  headers.set("X-Edge-Cache", "MISS");
  if (!("body" in object)) return respond(request, env, null, { status: 304, headers });

  if (object.range && isRange) {
    const { offset = 0, length = object.size - offset } = object.range as { offset?: number; length?: number };
    headers.set("Content-Range", `bytes ${offset}-${offset + length - 1}/${object.size}`);
    headers.set("Content-Length", String(length));
    return respond(request, env, request.method === "HEAD" ? null : object.body, { status: 206, headers });
  }

  headers.set("Content-Length", String(object.size));
  if (object.size > MAX_EDGE_CACHE_BYTES || request.method === "HEAD") {
    return respond(request, env, request.method === "HEAD" ? null : object.body, { status: 200, headers });
  }

  const [clientBody, cacheBody] = object.body.tee();
  const cacheHeaders = new Headers(headers);
  cacheHeaders.set("Cache-Control", "public, max-age=31536000, immutable");
  cacheHeaders.delete("X-Edge-Cache");
  ctx.waitUntil(cache.put(cacheKey, new Response(cacheBody, { headers: cacheHeaders })));
  return respond(request, env, clientBody, { status: 200, headers });
};

const handleDocumentAsset = async (
  request: Request,
  env: Env,
  ctx: ExecutionContext,
  documentId: string,
  asset: string,
) => {
  const token = readCookie(request, SESSION_COOKIE);
  if (!token || !SESSION_TOKEN.test(token)) {
    return respond(request, env, "Missing or expired session", { status: 401 });
  }
  const authorization = await authorizeDocument({
    apiUrl: env.API_URL,
    workerSecret: env.MEDIA_WORKER_SECRET,
    sessionToken: token,
    userAgent: request.headers.get("User-Agent") ?? "",
    documentId,
    ctx,
  });
  if (!authorization.ok) return respond(request, env, authorization.message, { status: authorization.status });

  const versioned = asset.match(VERSIONED_HLS);
  const target = resolveAssetKey(authorization.assets, versioned ? `hls/${versioned[2]}` : asset);
  if (!target) return respond(request, env, "Not found", { status: 404 });
  return serveObject(request, env, ctx, target.key, target.contentType, versioned?.[1]);
};

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    if (request.method === "OPTIONS") {
      const headers = corsHeaders(request, env);
      headers.set("Access-Control-Allow-Methods", "GET, HEAD, OPTIONS");
      headers.set("Access-Control-Allow-Headers", "Range, If-None-Match");
      headers.set("Access-Control-Max-Age", "86400");
      return new Response(null, { status: 204, headers });
    }

    const match = url.pathname.match(DOCUMENT_PATH);
    if (match && (request.method === "GET" || request.method === "HEAD")) {
      return handleDocumentAsset(request, env, ctx, decodeURIComponent(match[1]!), decodeURIComponent(match[2]!));
    }

    return respond(request, env, "Not found", { status: 404 });
  },
} satisfies ExportedHandler<Env>;
