import { Router } from "express";
import { validateSchema } from "../../../middleware/validator.middleware.js";
import * as speechController from "./speech.controller.js";
import { transcribeSpeechSchema } from "./speech.schema.js";

export const speechRouter: Router = Router();

speechRouter.post("/transcriptions", validateSchema(transcribeSpeechSchema), speechController.transcribe);
