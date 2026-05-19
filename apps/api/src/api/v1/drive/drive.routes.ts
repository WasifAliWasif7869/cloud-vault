import { Router } from "express"
import { listFilesHandler } from "./drive.controller.js"

export const driveRouter: Router = Router()

driveRouter.get("/files/list", listFilesHandler)
