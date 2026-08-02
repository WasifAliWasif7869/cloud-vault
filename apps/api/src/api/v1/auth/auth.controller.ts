import type { Request, Response } from "express";
import { config } from "../../../config/index.js";
import { establishUserSession } from "../../../lib/session.js";
import type { SignInValues, SignUpValues, VerifyEmailValues } from "./auth.schemas.js";
import { getGoogleLoginUrl } from "./use-cases/get-google-login-url.js";
import { resolveGoogleUser } from "./use-cases/resolve-google-user.js";
import { sendVerificationOTP } from "./use-cases/send-verification-otp.js";
import { signInUser } from "./use-cases/sign-in-user.js";
import { signUpUser } from "./use-cases/sign-up-user.js";

export const googleLoginHandler = (_req: Request, res: Response): void => {
  const url = getGoogleLoginUrl();
  res.json({ success: true, message: "URL generated successfully!", url });
};

export const googleLoginCallbackHandler = async (req: Request, res: Response) => {
  const { code } = req.query as { code?: string };
  const user = await resolveGoogleUser(code);
  await establishUserSession(user, req, res);
  return res.redirect(`${config.frontendBaseUrl}/callback`);
};

export const signInHandler = async (req: Request, res: Response) => {
  const user = await signInUser(req.body as SignInValues);
  await establishUserSession(user, req, res);
  return res.ok({ message: "Sign in Successfully" });
};

export const signUpHandler = async (req: Request, res: Response) => {
  const user = await signUpUser(req.body as SignUpValues);
  await establishUserSession(user, req, res);
  return res.ok({ message: "Sign up Successfully" });
};

export const verifyEmail = async (req: Request, res: Response) => {
  await sendVerificationOTP(req.body as VerifyEmailValues);
  return res.ok({ message: "OTP send Successfully" });
};
