import { Router } from "express";
import { validateSchema } from "../../../middleware/validator.middleware.js";
import {
  getMySessions,
  getUserInfo,
  logoutUser,
  revokeAllMySessions,
  revokeMySession,
  updateUserProfile,
} from "./profile.controller.js";
import { profileSchema } from "./profile.schema.js";

export const profileRouter: Router = Router();

profileRouter.get("/info", getUserInfo);
profileRouter.patch("/info", validateSchema(profileSchema), updateUserProfile);
profileRouter.get("/sessions", getMySessions);
profileRouter.delete("/sessions/all", revokeAllMySessions);
profileRouter.delete("/sessions/:sessionId", revokeMySession);
profileRouter.post("/logout", logoutUser);
