import { AppError } from "../../../../lib/app-error.js";
import { generateOTP } from "../../../../lib/session.js";
import { queueEmail } from "../../../../queues/send-email.js";
import {
  consumeAdminCode,
  isAdminSessionVerified,
  markAdminSessionVerified,
  storeAdminCode,
} from "../../../../redis/admin-session.js";

export const getAdminSession = async (user: AuthUserType, sessionId: string) => ({
  user: { id: user._id, name: user.name, email: user.email, profileImage: user.profileImage },
  verified: await isAdminSessionVerified(sessionId),
});

export const sendAdminCode = async (user: AuthUserType) => {
  const code = generateOTP();
  await storeAdminCode(user._id, code);
  await queueEmail({ name: "otpVerification", to: user.email, props: { otp: code } });
};

export const verifyAdminCode = async (user: AuthUserType, sessionId: string, code: string) => {
  const result = await consumeAdminCode(user._id, code);
  if (result === "locked") throw new AppError(429, "Too many attempts. Send a new code and try again.");
  if (result === "invalid") throw AppError.badRequest("That code is wrong or has expired");
  await markAdminSessionVerified(sessionId);
};
