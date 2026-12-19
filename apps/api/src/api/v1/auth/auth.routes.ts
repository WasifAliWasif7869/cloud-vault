import { Router } from "express";
import {
  googleLoginRateLimit,
  signInCodeRateLimit,
  signInCodeResendRateLimit,
  signInEmailRateLimit,
  signInIpRateLimit,
  signUpRateLimit,
  verifyEmailRateLimit,
} from "../../../middleware/rate-limit.middleware.js";
import { validateSchema } from "../../../middleware/validator.middleware.js";
import {
  cancelSignInHandler,
  completeSignInHandler,
  getSignInSessionsHandler,
  googleLoginCallbackHandler,
  googleLoginHandler,
  resendSignInCodeHandler,
  signInHandler,
  signUpHandler,
  verifyEmail,
  verifySignInCodeHandler,
} from "./auth.controller.js";
import {
  completeSignInSchema,
  signInCodeSchema,
  signInSchema,
  signUpSchema,
  verifyEmailSchema,
} from "./auth.schemas.js";

export const authRouter: Router = Router();

authRouter.post("/sign-in", signInIpRateLimit, signInEmailRateLimit, validateSchema(signInSchema), signInHandler);
authRouter.delete("/sign-in", cancelSignInHandler);
authRouter.post("/sign-in/verify", signInCodeRateLimit, validateSchema(signInCodeSchema), verifySignInCodeHandler);
authRouter.post("/sign-in/resend", signInCodeResendRateLimit, resendSignInCodeHandler);
authRouter.get("/sign-in/sessions", signInCodeRateLimit, getSignInSessionsHandler);
authRouter.post("/sign-in/complete", signInCodeRateLimit, validateSchema(completeSignInSchema), completeSignInHandler);
authRouter.post("/sign-up", signUpRateLimit, validateSchema(signUpSchema), signUpHandler);
authRouter.post("/verify-email", verifyEmailRateLimit, validateSchema(verifyEmailSchema), verifyEmail);
authRouter.post("/google/login", googleLoginRateLimit, googleLoginHandler);
authRouter.get("/google/callback", googleLoginCallbackHandler);
