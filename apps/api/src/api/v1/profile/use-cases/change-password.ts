import bcrypt from "bcrypt";
import UserModel from "../../../../db/models/user.model.js";
import { AppError } from "../../../../lib/app-error.js";
import { queueEmail } from "../../../../queues/send-email.js";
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

  await queueEmail({
    name: "passwordChanged",
    to: user.email,
    props: { name: user.name, signedOutOtherDevices: data.signOutOtherDevices },
  });
};
