import { Router } from "express";
import { accountChangeRateLimit } from "../../../middleware/rate-limit.middleware.js";
import { validateSchema } from "../../../middleware/validator.middleware.js";
import {
  completeMyTour,
  deleteMyAccount,
  getMyNotificationPreferences,
  getMySessions,
  getMyUsage,
  getUserInfo,
  getUserStorageUsage,
  logoutUser,
  revokeAllMySessions,
  revokeMySession,
  updateMyNotificationPreference,
  updateUserEmail,
  updateUserPassword,
  updateUserProfile,
} from "./profile.controller.js";
import {
  changeEmailSchema,
  changePasswordSchema,
  deleteAccountSchema,
  notificationPreferenceSchema,
  profileSchema,
} from "./profile.schema.js";

export const profileRouter: Router = Router();

profileRouter.get("/info", getUserInfo);
profileRouter.patch("/info", validateSchema(profileSchema), updateUserProfile);
profileRouter.patch("/email", accountChangeRateLimit, validateSchema(changeEmailSchema), updateUserEmail);
profileRouter.patch("/password", accountChangeRateLimit, validateSchema(changePasswordSchema), updateUserPassword);
profileRouter.get("/storage", getUserStorageUsage);
profileRouter.get("/usage", getMyUsage);
profileRouter.get("/notifications", getMyNotificationPreferences);
profileRouter.patch("/notifications", validateSchema(notificationPreferenceSchema), updateMyNotificationPreference);
profileRouter.patch("/tour", completeMyTour);
profileRouter.get("/sessions", getMySessions);
profileRouter.delete("/sessions/all", revokeAllMySessions);
profileRouter.delete("/sessions/:sessionId", revokeMySession);
profileRouter.post("/logout", logoutUser);
profileRouter.post("/delete-account", validateSchema(deleteAccountSchema), deleteMyAccount);
