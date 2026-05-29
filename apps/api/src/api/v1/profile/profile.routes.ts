import { Router } from "express"
import { getUserInfo } from "./profile.controller.js"

export const profileRouter: Router = Router()

profileRouter.get("/info", getUserInfo)
