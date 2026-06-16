import { Router } from "express";
import { validateSchema } from "../../../middleware/validator.js";
import { listMyDocuments, uploadDocument } from "./documents.controller.js";
import { uploadDocumentSchema } from "./documents.schema.js";

export const documentsRouter: Router = Router();

documentsRouter.get("/", listMyDocuments);
documentsRouter.post("/upload", validateSchema(uploadDocumentSchema), uploadDocument);
