import type { Request, Response } from "express";
import { SESSION_ID_COOKIE_KEY } from "../../../config/constants.js";
import type { ProfileFormValues } from "./profile.schema.js";
import { getProfile } from "./use-cases/get-profile.js";
import { listSessions } from "./use-cases/list-sessions.js";
import { logout } from "./use-cases/logout.js";
import { updateProfile } from "./use-cases/update-profile.js";

export const getUserInfo = async (req: Request, res: Response) => {
  const user = await getProfile(req.user);
  return res.ok({
    message: "Profile Fetched Successfully!!",
    user,
  });
};

export const updateUserProfile = async (req: Request, res: Response) => {
  await updateProfile(req.user, req.body as ProfileFormValues);
  return res.ok({ message: "Profile updated Successfully" });
};

export const getMySessions = async (req: Request, res: Response) => {
  const sessions = await listSessions(req.user._id, req.sessionId);
  return res.ok({
    message: "Sessions Fetched Successfully!!",
    sessions,
  });
};

export const logoutUser = async (req: Request, res: Response) => {
  await logout(req.sessionId, req.user._id.toString());
  res.clearCookie(SESSION_ID_COOKIE_KEY);
  return res.ok({
    message: "Logout Successfully!!",
  });
};
