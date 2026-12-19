import { Router } from "express";
import { dictationRateLimit } from "../../../middleware/rate-limit.middleware.js";
import { validateSchema } from "../../../middleware/validator.middleware.js";
import * as speechController from "./speech.controller.js";
import { transcribeSpeechSchema } from "./speech.schema.js";

export const speechRouter: Router = Router();

speechRouter.post(
  "/transcriptions",
  dictationRateLimit,
  validateSchema(transcribeSpeechSchema),
  speechController.transcribe,
);
