import type { FeatureKey } from "@cloudvault/settings";
import type { NextFunction, Request, Response } from "express";
import { assertFeatureEnabled } from "../lib/limits/index.js";

export const requireFeature = (feature: FeatureKey) => (_req: Request, _res: Response, next: NextFunction) => {
  assertFeatureEnabled(feature);
  next();
};
