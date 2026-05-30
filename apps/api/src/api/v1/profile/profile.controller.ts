import type { Request, Response } from "express"
import {
  revokeRedisSession,
  updateUserInRedis
} from "../../../redis/auth-session.js"
import { SESSION_ID_COOKIE_KEY } from "../../../config/constants.js"
import { profileSchema } from "./profile.schema.js"
import fileUpload from "express-fileupload"
import { generateSignedUrl, uploadFileToBucket } from "../../../lib/storage.js"
import userModel from "../../../db/models/user.model.js"

export const getUserInfo = async (req: Request, res: Response) => {
  return res.ok({
    message: "Profile Fetched Successfully!!",
    user: req.user
  })
}

export const updateUserProfile = async (req: Request, res: Response) => {
  const profileImageFile = req.files?.profileImage as
    | fileUpload.UploadedFile
    | undefined
  const payload = {
    profileImage: profileImageFile,
    ...req.body
  }
  console.log(typeof profileImageFile)
  const { success, data, error } = profileSchema.safeParse(payload)
  if (!success) {
    console.log(error)
    const errorMessage = error.issues[0]?.message || "Invalid Payload"
    return res.badRequest(`Bad Request: ${errorMessage}`)
  }
  const { email, name, profileImage } = data
  let path = ""
  if (typeof profileImage === "object" && profileImage !== null) {
    const url = await uploadFileToBucket(profileImage)
    if (!url) {
      return res.internalServerError("Unable to upload profile picture")
    }
    path = url
  }
  console.log(profileImage, email, name)
  const updatedUser = await userModel
    .findOneAndUpdate(
      { email: req.user.email },
      { name, email, profileImage: path },
      { new: true, lean: true }
    )
    .select("-password -tokens")
  if (!updatedUser) {
    return res.notFound("User not found")
  }
  updatedUser.profileImage = await generateSignedUrl(
    updatedUser.profileImage || ""
  )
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
