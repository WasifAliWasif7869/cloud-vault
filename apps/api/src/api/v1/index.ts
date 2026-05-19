import { Router } from "express"
import { authRouter } from "./auth/auth.routes.js"
import { driveRouter } from "./drive/drive.routes.js"

export const v1Router: Router = Router()

v1Router.use("/auth", authRouter)
v1Router.use("/drive", driveRouter)
