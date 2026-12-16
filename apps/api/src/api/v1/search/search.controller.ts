import type { Request, Response } from "express";
import { consumeDailyQuota } from "../../../lib/limits/index.js";
import type { SearchDocumentsParams } from "./search.schema.js";
import { searchDocuments } from "./use-cases/search-documents.js";

export const searchMyDocuments = async (req: Request, res: Response) => {
  await consumeDailyQuota(req.user, "smartSearchesPerDay");
  const started = performance.now();
  const controller = new AbortController();
  res.on("close", () => controller.abort());
  try {
    const results = await searchDocuments(req.user, req.body as SearchDocumentsParams, controller.signal);
    return res.ok({
      message: "Search completed successfully",
      results,
      tookMs: Math.round(performance.now() - started),
    });
  } catch (error) {
    if (controller.signal.aborted) return;
    throw error;
  }
};
