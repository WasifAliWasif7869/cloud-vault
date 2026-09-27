import { Router } from "express";
import { validateSchema } from "../../../middleware/validator.middleware.js";
import * as activityController from "./activity.controller.js";
import * as activitySchema from "./activity.schema.js";

export const activityRouter: Router = Router();

activityRouter.get("/", validateSchema(activitySchema.listActivitySchema), activityController.listMyActivity);
