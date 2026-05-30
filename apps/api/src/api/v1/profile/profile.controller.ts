import type { Request, Response } from "express"
import { SESSION_ID_COOKIE_KEY } from "../../../config/constants.js"
import userModel from "../../../db/models/user.model.js"
import {
  BUCKET_PATHS,
  generateSignedUrl,
  uploadFileToBucket
} from "../../../lib/storage.js"
import { bucketFileCleaner } from "../../../queues/bucket-file-cleaner.js"
import {
  revokeRedisSession,
  updateUserInRedis,
  verifyEmailOTP
} from "../../../redis/auth-session.js"
import type { ProfileFormValues } from "./profile.schema.js"

export const getUserInfo = async (req: Request, res: Response) => {
  const user = req.user
  if (
    user.profileImage &&
    BUCKET_PATHS.some((p) => user.profileImage?.startsWith(p))
  ) {
    user.profileImage = await generateSignedUrl(user.profileImage)
  }
  return res.ok({
    message: "Profile Fetched Successfully!!",
    user
  })
}

export const updateUserProfile = async (req: Request, res: Response) => {
  const data = req.body as ProfileFormValues
  const { email, name, profileImage } = data
  if (email !== req.user.email) {
    const isValidOTP = await verifyEmailOTP(email, data.otp || "")
    if (!isValidOTP) return res.badRequest("Invalid OTP")
  }
  let path
  if (typeof profileImage === "object" && profileImage !== null) {
    const url = await uploadFileToBucket(profileImage)
    if (!url) {
      return res.internalServerError("Unable to upload profile picture")
    }
    path = url
  }
  const updatedUser = await userModel
    .findOneAndUpdate(
      { email: req.user.email },
      { name, email, ...(path ? { profileImage: path } : {}) },
      { new: true, lean: true }
    )
    .select("-password -tokens")
  if (!updatedUser) {
    return res.notFound("User not found")
  }
  const currentImagePath = req.user.profileImage
  if (
    BUCKET_PATHS.some((p) => currentImagePath?.startsWith(p)) &&
    currentImagePath
  ) {
    await bucketFileCleaner.add("bucketFileCleaner", { key: currentImagePath })
  }
  await updateUserInRedis(req.sessionId, updatedUser)
  return res.ok({ message: "Profile updated Successfully" })
}

export const logoutUser = async (req: Request, res: Response) => {
  const sessionId = req.sessionId
  const userId = req.user._id.toString()
  const result = await revokeRedisSession({ sessionId, userId })
  if (!result) {
    return res.internalServerError("Something went wrong while logging out")
  }
  res.clearCookie(SESSION_ID_COOKIE_KEY)
  return res.ok({
    message: "Logout Successfully!!"
  })
}
