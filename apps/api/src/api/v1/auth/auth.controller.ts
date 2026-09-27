import type { Request, Response } from "express";
import { frontendCallbackUrl, oauthFailureMessage } from "../../../lib/oauth-callback.js";
import { establishUserSession } from "../../../lib/session.js";
import { recordActivity } from "../activity/activity.shared.js";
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
  const { code, error } = req.query as { code?: string; error?: string };

  if (error) {
    return res.redirect(frontendCallbackUrl("Google sign-in was not completed."));
  }

  try {
    const { user, isNewUser } = await resolveGoogleUser(code);
    await establishUserSession(user._id.toString(), req, res, isNewUser ? undefined : user);
    await recordActivity(req, {
      userId: user._id.toString(),
      action: isNewUser ? "auth.signed_up" : "auth.signed_in",
      metadata: { method: "google" },
    });
    return res.redirect(frontendCallbackUrl());
  } catch (err) {
    const message = oauthFailureMessage(err, "Could not sign in with Google. Please try again.");
    return res.redirect(frontendCallbackUrl(message));
  }
};

export const signInHandler = async (req: Request, res: Response) => {
  const user = await signInUser(req.body as SignInValues);
  await establishUserSession(user._id.toString(), req, res, user);
  await recordActivity(req, {
    userId: user._id.toString(),
    action: "auth.signed_in",
    metadata: { method: "password" },
  });
  return res.ok({ message: "Sign in Successfully" });
};

export const signUpHandler = async (req: Request, res: Response) => {
  const user = await signUpUser(req.body as SignUpValues);
  await establishUserSession(user._id.toString(), req, res);
  await recordActivity(req, {
    userId: user._id.toString(),
    action: "auth.signed_up",
    metadata: { method: "password" },
  });
  return res.ok({ message: "Sign up Successfully" });
};

export const verifyEmail = async (req: Request, res: Response) => {
  await sendVerificationOTP(req.body as VerifyEmailValues);
  return res.ok({ message: "OTP send Successfully" });
};
