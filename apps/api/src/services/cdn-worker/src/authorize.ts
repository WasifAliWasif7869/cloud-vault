import type { DocumentAssets } from "./assets";
import type { Env } from "./env";

export type Authorization =
  | { ok: true; assets: DocumentAssets }
  | { ok: false; status: 401 | 404 | 502; message: string };

interface AuthorizeRequest {
  sessionToken: string;
  userAgent: string;
  documentId: string;
}

const DECISION_TTL_SECONDS = 60;

const sha256Hex = async (value: string) => {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
};

const decisionCacheKey = async ({ sessionToken, userAgent, documentId }: AuthorizeRequest) => {
  const caller = await sha256Hex(`${sessionToken}\n${userAgent}`);
  return new Request(`https://edge-authz.internal/${caller}/${encodeURIComponent(documentId)}`);
};

const fetchDecision = async (env: Env, { sessionToken, userAgent, documentId }: AuthorizeRequest) => {
  let response: Response;
  try {
    response = await fetch(`${env.API_URL}/api/v1/edge/documents/${encodeURIComponent(documentId)}`, {
      headers: {
        "X-CDN-Secret": env.CDN_SECRET,
        "X-Session-Token": sessionToken,
        "X-Client-User-Agent": userAgent,
      },
    });
  } catch {
    return { ok: false, status: 502, message: "Authorization service is unreachable" } satisfies Authorization;
  }

  if (response.status === 401) return { ok: false, status: 401, message: "Session is invalid or expired" } as const;
  if (response.status === 404) return { ok: false, status: 404, message: "Not found" } as const;
  if (!response.ok) return { ok: false, status: 502, message: `Authorization failed (${response.status})` } as const;

  const { assets } = await response.json<{ assets: DocumentAssets }>();
  return { ok: true, assets } as const;
};

export const authorizeDocument = async (
  env: Env,
  ctx: ExecutionContext,
  request: AuthorizeRequest,
): Promise<Authorization> => {
  const cacheKey = await decisionCacheKey(request);
  const cached = await caches.default.match(cacheKey);
  if (cached) return { ok: true, assets: await cached.json<DocumentAssets>() };

  const decision = await fetchDecision(env, request);
  if (decision.ok) {
    const entry = Response.json(decision.assets, {
      headers: { "Cache-Control": `max-age=${DECISION_TTL_SECONDS}` },
    });
    ctx.waitUntil(caches.default.put(cacheKey, entry));
  }
  return decision;
};
