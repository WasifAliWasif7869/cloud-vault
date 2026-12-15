import { Router } from "express";
import { authorizeDocument } from "./edge.controller.js";

export const edgeRouter: Router = Router();

edgeRouter.get("/documents/:documentId", authorizeDocument);
