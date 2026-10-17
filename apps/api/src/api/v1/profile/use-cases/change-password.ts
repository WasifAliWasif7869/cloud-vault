import bcrypt from "bcrypt";
import UserModel from "../../../../db/models/user.model.js";
import { AppError } from "../../../../lib/app-error.js";
import { notifyUser } from "../../../../lib/notifications/notify-user.js";
import { invalidateCachedUser } from "../../../../redis/user-cache.js";
import type { ChangePasswordValues } from "../profile.schema.js";
import { revokeAllSessions } from "./revoke-all-sessions.js";

export const changePassword = async (
  currentUser: AuthUserType,
  currentSessionId: string,
  data: ChangePasswordValues,
) => {
  const user = await UserModel.findById(currentUser._id);
  if (!user) {
    throw AppError.notFound("User not found");
  }
  if (!user.password) {
    throw AppError.badRequest("This account uses Google Sign-In and has no password to change.");
  }
  const isValidPassword = await bcrypt.compare(data.currentPassword, user.password);
  if (!isValidPassword) {
    throw AppError.badRequest("Current password is incorrect");
  }

  user.password = data.newPassword;
  await user.save();

  await invalidateCachedUser(currentUser._id);
  if (data.signOutOtherDevices) {
    await revokeAllSessions(currentUser._id, currentSessionId);
  }

  await notifyUser({
    userId: currentUser._id,
    event: "passwordChanged",
    email: ({ name, email }) => ({
      name: "passwordChanged",
      to: email,
      props: { name, signedOutOtherDevices: data.signOutOtherDevices },
    }),
    inApp: {
      title: "Your password was changed",
      message: "If this wasn't you, reset your password and sign out your other devices right away.",
      tone: "warning",
    },
  });
};
