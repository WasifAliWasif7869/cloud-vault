import { Router } from "express"
import {
  googleAuthCallback,
  logInWithGoogle
} from "./controllers/google-auth.js"
import { listGoogleDriveFiles } from "./controllers/google-drive.js"

const router: Router = Router()

// Google Auth
router.route("/auth/google").post(logInWithGoogle)
router.route("/auth/google/callback").get(googleAuthCallback)

// Google Drive
router.route("/drive").get(listGoogleDriveFiles)

export default router
