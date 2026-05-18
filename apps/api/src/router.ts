import { Router } from "express"
import {
  googleAuthLoginCallback,
  logInWithGoogle
} from "./controllers/google-auth.js"
import { listGoogleDriveFiles } from "./controllers/google-drive.js"

const router: Router = Router()

// Google Auth
router.post("/auth/google/login", logInWithGoogle)
router.get("/auth/google/login/callback", googleAuthLoginCallback)

// Google Drive
router.get("/drive/files/list", listGoogleDriveFiles)

export default router
