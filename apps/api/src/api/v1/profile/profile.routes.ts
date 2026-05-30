import { Router } from "express"
import { getUserInfo, logoutUser } from "./profile.controller.js"

export const profileRouter: Router = Router()

profileRouter.get("/info", getUserInfo)
profileRouter.post("/logout", logoutUser)
