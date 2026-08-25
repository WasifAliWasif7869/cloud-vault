import { Router } from "express";
import { validateSchema } from "../../../middleware/validator.middleware.js";
import * as analyticsController from "./analytics.controller.js";
import { timelineSchema } from "./analytics.schema.js";

export const analyticsRouter: Router = Router();

analyticsRouter.get("/summary", analyticsController.getMyAnalyticsSummary);
analyticsRouter.get("/storage", analyticsController.getMyStorageBreakdown);
analyticsRouter.get("/timeline", validateSchema(timelineSchema), analyticsController.getMyIngestionTimeline);
