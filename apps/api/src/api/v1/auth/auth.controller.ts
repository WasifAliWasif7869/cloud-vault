import type { Request, Response } from "express";
import { PENDING_LOGIN_COOKIE_KEY } from "../../../config/constants.js";
import { AppError } from "../../../lib/app-error.js";
import { frontendCallbackUrl, frontendSessionLimitUrl, oauthFailureMessage } from "../../../lib/oauth-callback.js";
import { establishUserSession, hashSessionToken, pendingLoginCookieOptions } from "../../../lib/session.js";
import { claimPendingLogin, deletePendingLogin, type PendingLogin } from "../../../redis/pending-login.js";
import { recordActivity } from "../activity/activity.shared.js";
import type {
  CompleteSignInValues,
  SignInCodeValues,
  SignInValues,
  SignUpValues,
  VerifyEmailValues,
} from "./auth.schemas.js";
import { getGoogleLoginUrl } from "./use-cases/get-google-login-url.js";
import {
  freeSessionsForPendingLogin,
  getPendingLoginSessions,
  hasSessionRoom,
  resendSignInCode,
  sendSignInCode,
  startPendingLogin,
  verifySignInCode,
} from "./use-cases/pending-login.js";
import { resolveGoogleUser } from "./use-cases/resolve-google-user.js";
import { sendVerificationOTP } from "./use-cases/send-verification-otp.js";
import { signInUser } from "./use-cases/sign-in-user.js";
import { signUpUser } from "./use-cases/sign-up-user.js";

const getPendingLoginId = (req: Request) => {
  const token = req.cookies[PENDING_LOGIN_COOKIE_KEY] as string | undefined;
  if (!token) throw AppError.unauthorized("Your sign-in has expired. Please sign in again.");
  return hashSessionToken(token);
};

const finishPendingLogin = async (req: Request, res: Response, pendingLoginId: string, login: PendingLogin) => {
  if (!(await claimPendingLogin(pendingLoginId))) {
    throw AppError.unauthorized("Your sign-in has expired. Please sign in again.");
  }
  await deletePendingLogin(pendingLoginId);
  await establishUserSession(login.userId, req, res, true);
  res.clearCookie(PENDING_LOGIN_COOKIE_KEY, pendingLoginCookieOptions());
  await recordActivity(req, {
    userId: login.userId,
    action: "auth.signed_in",
    metadata: { method: login.method },
  });
};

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
    const userId = user._id.toString();
    if (!isNewUser && !(await hasSessionRoom(userId))) {
      const token = await startPendingLogin({ userId, method: "google", verified: true });
      res.cookie(PENDING_LOGIN_COOKIE_KEY, token, pendingLoginCookieOptions());
      return res.redirect(frontendSessionLimitUrl());
    }
    await establishUserSession(userId, req, res, !isNewUser);
    await recordActivity(req, {
      userId,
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
  const token = await startPendingLogin({ userId: user._id.toString(), method: "password", verified: false });
  await sendSignInCode(hashSessionToken(token), user.email);
  res.cookie(PENDING_LOGIN_COOKIE_KEY, token, pendingLoginCookieOptions());
  return res.ok({ message: "We emailed you a sign-in code" });
};

export const resendSignInCodeHandler = async (req: Request, res: Response) => {
  await resendSignInCode(getPendingLoginId(req));
  return res.ok({ message: "We emailed you a new sign-in code" });
};

export const verifySignInCodeHandler = async (req: Request, res: Response) => {
  const pendingLoginId = getPendingLoginId(req);
  const login = await verifySignInCode(pendingLoginId, (req.body as SignInCodeValues).code);
  if (!(await hasSessionRoom(login.userId))) {
    return res.ok({ message: "You are signed in on too many devices", status: "session-limit" });
  }
  await finishPendingLogin(req, res, pendingLoginId, login);
  return res.ok({ message: "Sign in Successfully", status: "signed-in" });
};

export const getSignInSessionsHandler = async (req: Request, res: Response) => {
  const { limit, sessions } = await getPendingLoginSessions(getPendingLoginId(req));
  return res.ok({ message: "Sessions Fetched Successfully!!", limit, sessions });
};

export const completeSignInHandler = async (req: Request, res: Response) => {
  const pendingLoginId = getPendingLoginId(req);
  const login = await freeSessionsForPendingLogin(pendingLoginId, (req.body as CompleteSignInValues).sessionIds);
  await finishPendingLogin(req, res, pendingLoginId, login);
  return res.ok({ message: "Sign in Successfully" });
};

export const cancelSignInHandler = async (req: Request, res: Response) => {
  const token = req.cookies[PENDING_LOGIN_COOKIE_KEY] as string | undefined;
  if (token) await deletePendingLogin(hashSessionToken(token));
  res.clearCookie(PENDING_LOGIN_COOKIE_KEY, pendingLoginCookieOptions());
  return res.ok({ message: "Sign in cancelled" });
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
