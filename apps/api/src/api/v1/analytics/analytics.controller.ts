import type { Request, Response } from "express";
import type { TimelineParams } from "./analytics.schema.js";
import { getAnalyticsSummary } from "./use-cases/get-analytics-summary.js";
import { getIngestionTimeline } from "./use-cases/get-ingestion-timeline.js";
import { getStorageBreakdown } from "./use-cases/get-storage-breakdown.js";

export const getMyAnalyticsSummary = async (req: Request, res: Response) => {
  const summary = await getAnalyticsSummary(req.user);
  return res.ok({ message: "Analytics Summary Fetched Successfully!!", summary });
};

export const getMyStorageBreakdown = async (req: Request, res: Response) => {
  const storage = await getStorageBreakdown(req.user);
  return res.ok({ message: "Storage Breakdown Fetched Successfully!!", storage });
};

export const getMyIngestionTimeline = async (req: Request, res: Response) => {
  const { period } = req.body as TimelineParams;
  const timeline = await getIngestionTimeline(req.user, period, req.timezone);
  return res.ok({ message: "Ingestion Timeline Fetched Successfully!!", timeline });
};
