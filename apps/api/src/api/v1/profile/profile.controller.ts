import type { Request, Response } from "express";
import { SESSION_ID_COOKIE_KEY } from "../../../config/constants.js";
import { sessionCookieOptions } from "../../../lib/session.js";
import { recordActivity } from "../activity/activity.shared.js";
import type {
  ChangeEmailValues,
  ChangePasswordValues,
  DeleteAccountValues,
  NotificationPreferenceValues,
  ProfileFormValues,
} from "./profile.schema.js";
import { changeEmail } from "./use-cases/change-email.js";
import { changePassword } from "./use-cases/change-password.js";
import { completeTour } from "./use-cases/complete-tour.js";
import { deleteAccount } from "./use-cases/delete-account.js";
import { getNotificationPreferences } from "./use-cases/get-notification-preferences.js";
import { getProfile } from "./use-cases/get-profile.js";
import { getStorageUsage } from "./use-cases/get-storage-usage.js";
import { getUsage } from "./use-cases/get-usage.js";
import { listSessions } from "./use-cases/list-sessions.js";
import { logout } from "./use-cases/logout.js";
import { revokeAllSessions } from "./use-cases/revoke-all-sessions.js";
import { revokeSession } from "./use-cases/revoke-session.js";
import { updateNotificationPreference } from "./use-cases/update-notification-preference.js";
import { updateProfile } from "./use-cases/update-profile.js";

export const getUserInfo = async (req: Request, res: Response) => {
  const user = await getProfile(req.user);
  return res.ok({
    message: "Profile Fetched Successfully!!",
    user,
  });
};

export const getUserStorageUsage = async (req: Request, res: Response) => {
  const storage = await getStorageUsage(req.user);
  return res.ok({
    message: "Storage Usage Fetched Successfully!!",
    storage,
  });
};

export const getMyUsage = async (req: Request, res: Response) => {
  const usage = await getUsage(req.user);
  return res.ok({ message: "Usage Fetched Successfully!!", usage });
};

export const updateUserProfile = async (req: Request, res: Response) => {
  await updateProfile(req.user, req.body as ProfileFormValues);
  await recordActivity(req, { action: "account.profile_updated" });
  return res.ok({ message: "Profile updated Successfully" });
};

export const updateUserEmail = async (req: Request, res: Response) => {
  const { email } = req.body as ChangeEmailValues;
  await changeEmail(req.user, req.body as ChangeEmailValues);
  await recordActivity(req, {
    action: "account.email_changed",
    metadata: { previousEmail: req.user.email, newEmail: email },
  });
  return res.ok({ message: "Email updated Successfully" });
};

export const updateUserPassword = async (req: Request, res: Response) => {
  await changePassword(req.user, req.sessionId, req.body as ChangePasswordValues);
  await recordActivity(req, { action: "security.password_changed" });
  return res.ok({ message: "Password updated Successfully" });
};

export const getMyNotificationPreferences = async (req: Request, res: Response) => {
  const categories = await getNotificationPreferences(req.user._id);
  return res.ok({ message: "Notification Preferences Fetched Successfully!!", categories });
};

export const updateMyNotificationPreference = async (req: Request, res: Response) => {
  const categories = await updateNotificationPreference(req.user._id, req.body as NotificationPreferenceValues);
  return res.ok({ message: "Notification Preference Updated Successfully", categories });
};

export const completeMyTour = async (req: Request, res: Response) => {
  const tourCompletedAt = await completeTour(req.user._id);
  return res.ok({ message: "Tour Completed Successfully", tourCompletedAt });
};

export const getMySessions = async (req: Request, res: Response) => {
  const sessions = await listSessions(req.user._id, req.sessionId);
  return res.ok({
    message: "Sessions Fetched Successfully!!",
    sessions,
  });
};

export const revokeMySession = async (req: Request, res: Response) => {
  await revokeSession({
    userId: req.user._id,
    currentSessionId: req.sessionId,
    sessionId: req.params.sessionId as string,
  });
  await recordActivity(req, { action: "security.session_revoked" });
  return res.ok({ message: "Session Revoked Successfully!!" });
};

export const revokeAllMySessions = async (req: Request, res: Response) => {
  await revokeAllSessions(req.user._id, req.sessionId);
  await recordActivity(req, { action: "security.all_sessions_revoked" });
  return res.ok({ message: "All Other Sessions Revoked Successfully!!" });
};

export const logoutUser = async (req: Request, res: Response) => {
  await logout(req.sessionId, req.user._id.toString());
  await recordActivity(req, { action: "auth.signed_out" });
  res.clearCookie(SESSION_ID_COOKIE_KEY, sessionCookieOptions());
  return res.ok({
    message: "Logout Successfully!!",
  });
};

export const deleteMyAccount = async (req: Request, res: Response) => {
  await deleteAccount(req.user, req.sessionId, req.body as DeleteAccountValues);
  res.clearCookie(SESSION_ID_COOKIE_KEY, sessionCookieOptions());
  return res.ok({ message: "Account Deleted Successfully" });
};
