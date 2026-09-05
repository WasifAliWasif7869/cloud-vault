import { Router } from "express";
import { validateSchema } from "../../../middleware/validator.middleware.js";
import * as browserController from "./browser.controller.js";
import { connectBrowserSchema } from "./browser.schema.js";

export const browserRouter: Router = Router();

browserRouter.post("/connect", validateSchema(connectBrowserSchema), browserController.connectToBrowser);
