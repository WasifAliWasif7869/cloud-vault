import { parseAssetPath, resolveAssetKey } from "./assets";
import { authorizeDocument } from "./authorize";
import type { Env } from "./env";
import { respondError } from "./http";
import { serveObject } from "./serve-object";
import { readSessionToken } from "./session";

const DOCUMENT_ASSET_PATH = /^\/d\/([^/]+)\/(.+)$/;

const decode = (value: string) => {
  try {
    return decodeURIComponent(value);
  } catch {
    return null;
  }
};

export const matchDocumentAsset = (url: URL) => {
  const match = url.pathname.match(DOCUMENT_ASSET_PATH);
  if (!match) return null;
  const documentId = decode(match[1] ?? "");
  const assetPath = decode(match[2] ?? "");
  return documentId && assetPath ? { documentId, assetPath } : null;
};

export const serveDocumentAsset = async (
  request: Request,
  env: Env,
  ctx: ExecutionContext,
  { documentId, assetPath }: { documentId: string; assetPath: string },
) => {
  const sessionToken = readSessionToken(request);
  if (!sessionToken) return respondError(request, env, 401, "Missing or expired session");

  const authorization = await authorizeDocument(env, ctx, {
    sessionToken,
    userAgent: request.headers.get("User-Agent") ?? "",
    documentId,
  });
  if (!authorization.ok) return respondError(request, env, authorization.status, authorization.message);

  const { asset, version } = parseAssetPath(assetPath, new URL(request.url).searchParams.get("v"));
  const target = resolveAssetKey(authorization.assets, asset);
  if (!target) return respondError(request, env, 404, "Not found");

  return serveObject({ request, env, ctx, target, version });
};
