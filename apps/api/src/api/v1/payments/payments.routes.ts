import { Router } from "express";
import { validateSchema } from "../../../middleware/validator.middleware.js";
import * as paymentsController from "./payments.controller.js";
import * as paymentsSchema from "./payments.schema.js";

export const paymentsRouter: Router = Router();

paymentsRouter.post(
  "/subscribe",
  validateSchema(paymentsSchema.createSubscriptionSchema),
  paymentsController.subscribeToPlan,
);
paymentsRouter.post(
  "/cancel",
  validateSchema(paymentsSchema.cancelSubscriptionSchema),
  paymentsController.cancelUserSubscription,
);
paymentsRouter.post("/resume", paymentsController.resumeUserSubscription);
