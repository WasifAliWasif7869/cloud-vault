import { Router } from "express"
import {
  getUserInfo,
  logoutUser,
  updateUserProfile
} from "./profile.controller.js"

export const profileRouter: Router = Router()

profileRouter.get("/info", getUserInfo)
profileRouter.patch("/info", updateUserProfile)
profileRouter.post("/logout", logoutUser)
