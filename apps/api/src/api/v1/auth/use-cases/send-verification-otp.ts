import { createElement } from "react";
import UserModel from "../../../../db/models/user.model.js";
import { AppError } from "../../../../lib/app-error.js";
import { OTPVerificationEmail } from "../../../../lib/emails/otp-verification.js";
import { sendMail } from "../../../../lib/resend-mail.js";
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

  const sent = await sendMail({
    to: values.email,
    subject: `${otp} is your verification code`,
    react: createElement(OTPVerificationEmail, { otp }),
  });
  if (!sent) {
    throw AppError.internal("Could not send the verification email. Please try again.");
  }
};
