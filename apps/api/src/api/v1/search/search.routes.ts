import { Router } from "express";
import { searchRateLimit } from "../../../middleware/rate-limit.middleware.js";
import { validateSchema } from "../../../middleware/validator.middleware.js";
import * as searchController from "./search.controller.js";
import * as searchSchema from "./search.schema.js";

export const searchRouter: Router = Router();

searchRouter.get(
  "/",
  searchRateLimit,
  validateSchema(searchSchema.searchDocumentsSchema),
  searchController.searchMyDocuments,
);
