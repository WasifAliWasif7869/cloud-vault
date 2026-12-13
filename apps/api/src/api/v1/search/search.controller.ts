import type { Request, Response } from "express";
import type { SearchDocumentsParams } from "./search.schema.js";
import { searchDocuments } from "./use-cases/search-documents.js";

export const searchMyDocuments = async (req: Request, res: Response) => {
  const started = performance.now();
  const results = await searchDocuments(req.user, req.body as SearchDocumentsParams);
  return res.ok({
    message: "Search completed successfully",
    results,
    tookMs: Math.round(performance.now() - started),
  });
};
