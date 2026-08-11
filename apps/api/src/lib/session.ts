import crypto from "node:crypto";
import type { Request, Response } from "express";
import { OTP_LENGTH, SESSION_EXPIRY_TIME, SESSION_ID_COOKIE_KEY } from "../config/constants.js";
import { config } from "../config/index.js";
import { createRedisSession } from "../redis/auth-session.js";

export const generateOTP = (length: number = OTP_LENGTH) => {
  let otp = "";
  for (let index = 0; index < length; index++) {
    otp += crypto.randomInt(0, 10);
  }
  return otp;
};

export const establishUserSession = async (user: SessionType["user"], req: Request, res: Response) => {
  const randomBytes = crypto.randomBytes(32).toString("hex");
  const sessionId = crypto
    .createHmac("sha-256", config.cookieParserSecret)
    .update(user._id.toString() || "")
    .update(randomBytes)
    .digest("hex");

  const plainUser = { ...user };
  delete plainUser.password;

  await createRedisSession({
    sessionId,
    user: plainUser,
    deviceDetails: req.deviceDetails,
  });

  res.cookie(SESSION_ID_COOKIE_KEY, sessionId, {
    httpOnly: true,
    sameSite: "lax",
    maxAge: SESSION_EXPIRY_TIME,
  });
};
