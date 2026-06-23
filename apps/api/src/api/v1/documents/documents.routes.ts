import { Router } from "express";
import { validateSchema } from "../../../middleware/validator.js";
import { listMyDocuments, uploadDocument } from "./documents.controller.js";
import { listDocumentsParamsSchema, uploadDocumentSchema } from "./documents.schema.js";

export const documentsRouter: Router = Router();

documentsRouter.get("{/:parentId}", validateSchema(listDocumentsParamsSchema), listMyDocuments);
documentsRouter.post("/upload", validateSchema(uploadDocumentSchema), uploadDocument);
