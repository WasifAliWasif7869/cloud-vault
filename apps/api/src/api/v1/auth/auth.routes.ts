import { Router } from "express"
import {
  googleLoginHandler,
  googleLoginCallbackHandler,
  signInHandler,
  signUpHandler
} from "./auth.controller.js"

export const authRouter: Router = Router()

authRouter.post("/sign-in", signInHandler)
authRouter.post("/sign-up", signUpHandler)
authRouter.post("/google/login", googleLoginHandler)
authRouter.get("/google/callback", googleLoginCallbackHandler)
