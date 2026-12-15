import { matchDocumentAsset, serveDocumentAsset } from "./document-asset";
import type { Env } from "./env";
import { respondError, respondPreflight } from "./http";

const READ_METHODS = new Set(["GET", "HEAD"]);

export default {
  async fetch(request, env, ctx) {
    if (request.method === "OPTIONS") return respondPreflight(request, env);

    const documentAsset = READ_METHODS.has(request.method) ? matchDocumentAsset(new URL(request.url)) : null;
    if (documentAsset) return serveDocumentAsset(request, env, ctx, documentAsset);

    return respondError(request, env, 404, "Not found");
  },
} satisfies ExportedHandler<Env>;
