import { Router } from "express";
import { getPublicAppSettings } from "./settings.controller.js";

export const settingsRouter: Router = Router();

settingsRouter.get("/public", getPublicAppSettings);
