import { Router } from "express";
import { listMyDocuments } from "./documents.controller.js";

export const documentsRouter: Router = Router();

documentsRouter.get("/", listMyDocuments);
