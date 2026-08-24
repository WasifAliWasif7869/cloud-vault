import { Router } from "express";
import { validateSchema } from "../../../middleware/validator.middleware.js";
import {
  getMySessions,
  getUserInfo,
  getUserStorageUsage,
  logoutUser,
  revokeAllMySessions,
  revokeMySession,
  updateUserEmail,
  updateUserPassword,
  updateUserProfile,
} from "./profile.controller.js";
import { changeEmailSchema, changePasswordSchema, profileSchema } from "./profile.schema.js";

export const profileRouter: Router = Router();

profileRouter.get("/info", getUserInfo);
profileRouter.patch("/info", validateSchema(profileSchema), updateUserProfile);
profileRouter.patch("/email", validateSchema(changeEmailSchema), updateUserEmail);
profileRouter.patch("/password", validateSchema(changePasswordSchema), updateUserPassword);
profileRouter.get("/storage", getUserStorageUsage);
profileRouter.get("/sessions", getMySessions);
profileRouter.delete("/sessions/all", revokeAllMySessions);
profileRouter.delete("/sessions/:sessionId", revokeMySession);
profileRouter.post("/logout", logoutUser);
