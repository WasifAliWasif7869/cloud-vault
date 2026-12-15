import UserModel from "../../../../db/models/user.model.js";
import { AppError } from "../../../../lib/app-error.js";
import { notifyUser } from "../../../../lib/notifications/notify-user.js";
import { verifyEmailOTP } from "../../../../redis/auth-session.js";
import { invalidateCachedUser } from "../../../../redis/user-cache.js";
import type { ChangeEmailValues } from "../profile.schema.js";

export const changeEmail = async (currentUser: AuthUserType, data: ChangeEmailValues) => {
  const { email, otp } = data;
  if (currentUser.provider) {
    throw AppError.badRequest("This account uses Google Sign-In, so its email cannot be changed.");
  }
  if (email === currentUser.email) {
    throw AppError.badRequest("New email must be different from your current email");
  }
  const alreadyExists = await UserModel.exists({ email });
  if (alreadyExists) {
    throw AppError.badRequest("User with this email already exists");
  }
  const isValidOTP = await verifyEmailOTP(email, otp);
  if (!isValidOTP) {
    throw AppError.badRequest("Invalid OTP");
  }
  const updatedUser = await UserModel.findByIdAndUpdate(currentUser._id, { email }, { new: true, lean: true }).select(
    "-password -tokens",
  );
  if (!updatedUser) {
    throw AppError.notFound("User not found");
  }
  await invalidateCachedUser(currentUser._id);

  await notifyUser({
    userId: currentUser._id,
    event: "emailChanged",
    email: ({ name }) => ({
      name: "emailChanged",
      to: [currentUser.email, email],
      props: { name, previousEmail: currentUser.email, newEmail: email },
    }),
    inApp: {
      title: "Your email address was changed",
      message: `Your account email is now ${email}.`,
      tone: "info",
    },
  });
};
