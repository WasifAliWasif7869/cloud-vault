import { Router } from "express";
import { listMyUploads } from "./my-uploads.controller.js";

export const myUploadRouter: Router = Router();

myUploadRouter.get("/", listMyUploads);
