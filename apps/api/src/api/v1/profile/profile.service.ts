import UserModel from "../../../db/models/user.model.js";
import { AppError } from "../../../lib/app-error.js";
import { BUCKET_PATHS, generateSignedUrl, uploadFileToBucket } from "../../../lib/storage.js";
import { bucketFileCleaner } from "../../../queues/bucket-file-cleaner.js";
import { revokeRedisSession, updateUserInRedis, verifyEmailOTP } from "../../../redis/auth-session.js";
import type { ProfileFormValues } from "./profile.schema.js";

/**
 * Resolves the user's profile for display, signing the profile image URL when
 * it points at our bucket.
 */
export const getProfile = async (user: SessionType["user"]) => {
  if (user.profileImage && BUCKET_PATHS.some((p) => user.profileImage?.startsWith(p))) {
    user.profileImage = await generateSignedUrl(user.profileImage);
  }
  return user;
};

/**
 * Updates the user's profile: validates an OTP on email change, uploads a new
 * profile image, persists the changes, schedules cleanup of the old image, and
 * refreshes the cached session.
 */
export const updateProfile = async (currentUser: SessionType["user"], sessionId: string, data: ProfileFormValues) => {
  const { email, name, profileImage } = data;
  if (email !== currentUser.email) {
    const isValidOTP = await verifyEmailOTP(email, data.otp || "");
    if (!isValidOTP) {
      throw AppError.badRequest("Invalid OTP");
    }
  }
  let path: string | undefined;
  if (typeof profileImage === "object" && profileImage !== null) {
    const url = await uploadFileToBucket(profileImage);
    if (!url) {
      throw AppError.internal("Unable to upload profile picture");
    }
    path = url;
  }
  const updatedUser = await UserModel.findOneAndUpdate(
    { email: currentUser.email },
    { name, email, ...(path ? { profileImage: path } : {}) },
    { new: true, lean: true },
  ).select("-password -tokens");
  if (!updatedUser) {
    throw AppError.notFound("User not found");
  }
  const currentImagePath = currentUser.profileImage;
  if (BUCKET_PATHS.some((p) => currentImagePath?.startsWith(p)) && currentImagePath) {
    await bucketFileCleaner.add("bucketFileCleaner", { key: currentImagePath });
  }
  await updateUserInRedis(sessionId, updatedUser);
};

export const logout = async (sessionId: string, userId: string) => {
  const result = await revokeRedisSession({ sessionId, userId });
  if (!result) {
    throw AppError.internal("Something went wrong while logging out");
  }
};
