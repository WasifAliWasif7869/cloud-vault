import { Router } from "express"
import {
  googleLoginHandler,
  googleLoginCallbackHandler,
  signInHandler,
  signUpHandler,
  verifyEmail
} from "./auth.controller.js"

export const authRouter: Router = Router()

authRouter.post("/sign-in", signInHandler)
authRouter.post("/sign-up", signUpHandler)
authRouter.post("/verify-email", verifyEmail)
authRouter.post("/google/login", googleLoginHandler)
authRouter.get("/google/callback", googleLoginCallbackHandler)
