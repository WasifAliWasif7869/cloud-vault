import type { Request, Response } from "express";
import { SESSION_ID_COOKIE_KEY } from "../../../config/constants.js";
import type { ProfileFormValues } from "./profile.schema.js";
import { getProfile, logout, updateProfile } from "./profile.service.js";

export const getUserInfo = async (req: Request, res: Response) => {
  const user = await getProfile(req.user);
  return res.ok({
    message: "Profile Fetched Successfully!!",
    user,
  });
};

export const updateUserProfile = async (req: Request, res: Response) => {
  await updateProfile(req.user, req.sessionId, req.body as ProfileFormValues);
  return res.ok({ message: "Profile updated Successfully" });
};

export const logoutUser = async (req: Request, res: Response) => {
  await logout(req.sessionId, req.user._id.toString());
  res.clearCookie(SESSION_ID_COOKIE_KEY);
  return res.ok({
    message: "Logout Successfully!!",
  });
};
