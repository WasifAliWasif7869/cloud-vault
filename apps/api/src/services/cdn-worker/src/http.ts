import type { Env } from "./env";

const corsHeaders = (request: Request, env: Env) => {
  const headers = new Headers({ Vary: "Origin" });
  const origin = request.headers.get("Origin");
  const allowed = env.ALLOWED_ORIGINS.split(",").map((value) => value.trim());
  if (origin && allowed.includes(origin)) {
    headers.set("Access-Control-Allow-Origin", origin);
    headers.set("Access-Control-Allow-Credentials", "true");
    headers.set("Access-Control-Expose-Headers", "Content-Length, Content-Range, Accept-Ranges, ETag");
  }
  return headers;
};

export const respond = (
  request: Request,
  env: Env,
  body: BodyInit | null,
  init: ResponseInit & { headers?: Headers } = {},
) => {
  const headers = corsHeaders(request, env);
  for (const [name, value] of init.headers ?? []) headers.set(name, value);
  return new Response(request.method === "HEAD" ? null : body, { ...init, headers });
};

export const respondError = (request: Request, env: Env, status: number, message: string) =>
  respond(request, env, message, { status });

export const respondPreflight = (request: Request, env: Env) => {
  const headers = corsHeaders(request, env);
  headers.set("Access-Control-Allow-Methods", "GET, HEAD, OPTIONS");
  headers.set("Access-Control-Allow-Headers", "Range, If-None-Match");
  headers.set("Access-Control-Max-Age", "86400");
  return new Response(null, { status: 204, headers });
};
