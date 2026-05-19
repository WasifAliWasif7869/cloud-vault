import { Router } from "express"
import {
  googleLoginHandler,
  googleLoginCallbackHandler
} from "./auth.controller.js"

export const authRouter: Router = Router()

authRouter.post("/google/login", googleLoginHandler)
authRouter.get("/google/callback", googleLoginCallbackHandler)
