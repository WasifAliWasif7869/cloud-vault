import UserModel from "../../../../db/models/user.model.js";
import { AppError } from "../../../../lib/app-error.js";
import { generateOTP } from "../../../../lib/session.js";
import { createOTPInRedis } from "../../../../redis/auth-session.js";
import type { VerifyEmailValues } from "../auth.schemas.js";

export const sendVerificationOTP = async (values: VerifyEmailValues) => {
  const alreadyExists = await UserModel.exists({ email: values.email });
  if (alreadyExists) {
    throw AppError.badRequest("User with this email already exists");
  }
  const otp = generateOTP();
  await createOTPInRedis(values.email, otp);
};
