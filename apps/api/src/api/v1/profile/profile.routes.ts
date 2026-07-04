import { Router } from "express";
import { validateSchema } from "../../../middleware/validator.middleware.js";
import { getUserInfo, logoutUser, updateUserProfile } from "./profile.controller.js";
import { profileSchema } from "./profile.schema.js";

export const profileRouter: Router = Router();

profileRouter.get("/info", getUserInfo);
profileRouter.patch("/info", validateSchema(profileSchema), updateUserProfile);
profileRouter.post("/logout", logoutUser);
