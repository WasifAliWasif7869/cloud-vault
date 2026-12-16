import type { Request, Response } from "express";
import { getPublicSettings } from "../../../lib/settings/index.js";

export const getPublicAppSettings = (_req: Request, res: Response) =>
  res.ok({ message: "Settings Fetched Successfully!!", settings: getPublicSettings() });
