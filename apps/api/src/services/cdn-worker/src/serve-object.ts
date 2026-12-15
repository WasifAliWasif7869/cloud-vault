import type { AssetTarget } from "./assets";
import type { Env } from "./env";
import { respond, respondError } from "./http";
import { BROWSER_CACHE_CONTROL, EDGE_CACHE_CONTROL, objectHeaders } from "./object-headers";

const MAX_EDGE_CACHE_BYTES = 100 * 1024 * 1024;

interface ServeObjectOptions {
  request: Request;
  env: Env;
  ctx: ExecutionContext;
  target: AssetTarget;
  version: string;
}

const edgeCacheKey = (request: Request, key: string, version: string) =>
  new Request(new URL(`/_cache/${key}?v=${encodeURIComponent(version)}`, request.url).toString());

const byteRange = (range: R2Range, size: number) => {
  const { offset, length, suffix } = range as { offset?: number; length?: number; suffix?: number };
  if (suffix !== undefined) {
    const suffixLength = Math.min(suffix, size);
    return { offset: size - suffixLength, length: suffixLength };
  }
  const start = offset ?? 0;
  return { offset: start, length: length ?? size - start };
};

const serveCached = (request: Request, env: Env, cached: Response) => {
  const headers = new Headers(cached.headers);
  headers.set("Cache-Control", BROWSER_CACHE_CONTROL);
  headers.set("X-Edge-Cache", "HIT");
  const notModified = request.headers.get("If-None-Match") === cached.headers.get("ETag");
  return notModified
    ? respond(request, env, null, { status: 304, headers })
    : respond(request, env, cached.body, { status: 200, headers });
};

const storeInEdgeCache = (ctx: ExecutionContext, cacheKey: Request, body: ReadableStream, headers: Headers) => {
  const cacheHeaders = new Headers(headers);
  cacheHeaders.set("Cache-Control", EDGE_CACHE_CONTROL);
  cacheHeaders.delete("X-Edge-Cache");
  ctx.waitUntil(caches.default.put(cacheKey, new Response(body, { headers: cacheHeaders })));
};

export const serveObject = async ({ request, env, ctx, target, version }: ServeObjectOptions) => {
  const cacheKey = edgeCacheKey(request, target.key, version);
  const isRange = request.headers.has("Range");

  if (!isRange) {
    const cached = await caches.default.match(cacheKey);
    if (cached) return serveCached(request, env, cached);
  }

  const object = await env.BUCKET.get(target.key, { range: request.headers, onlyIf: request.headers });
  if (!object) return respondError(request, env, 404, "Not found");

  const headers = objectHeaders(object, target.key, target.contentType);
  headers.set("X-Edge-Cache", "MISS");
  if (!("body" in object)) return respond(request, env, null, { status: 304, headers });

  if (isRange && object.range) {
    const { offset, length } = byteRange(object.range, object.size);
    headers.set("Content-Range", `bytes ${offset}-${offset + length - 1}/${object.size}`);
    headers.set("Content-Length", String(length));
    return respond(request, env, object.body, { status: 206, headers });
  }

  headers.set("Content-Length", String(object.size));
  if (request.method === "HEAD" || object.size > MAX_EDGE_CACHE_BYTES) {
    return respond(request, env, object.body, { status: 200, headers });
  }

  const [clientBody, cacheBody] = object.body.tee();
  storeInEdgeCache(ctx, cacheKey, cacheBody, headers);
  return respond(request, env, clientBody, { status: 200, headers });
};
