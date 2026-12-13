import { Router } from "express";
import { validateSchema } from "../../../middleware/validator.middleware.js";
import * as searchController from "./search.controller.js";
import * as searchSchema from "./search.schema.js";

export const searchRouter: Router = Router();

searchRouter.get("/", validateSchema(searchSchema.searchDocumentsSchema), searchController.searchMyDocuments);
