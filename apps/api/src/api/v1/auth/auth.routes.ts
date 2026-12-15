import { Router } from "express";
import { validateSchema } from "../../../middleware/validator.middleware.js";
import {
  googleLoginCallbackHandler,
  googleLoginHandler,
  signInHandler,
  signUpHandler,
  verifyEmail,
} from "./auth.controller.js";
import { signInSchema, signUpSchema, verifyEmailSchema } from "./auth.schemas.js";

export const authRouter: Router = Router();

authRouter.post("/sign-in", validateSchema(signInSchema), signInHandler);
authRouter.post("/sign-up", validateSchema(signUpSchema), signUpHandler);
authRouter.post("/verify-email", validateSchema(verifyEmailSchema), verifyEmail);
authRouter.post("/google/login", googleLoginHandler);
authRouter.get("/google/callback", googleLoginCallbackHandler);
