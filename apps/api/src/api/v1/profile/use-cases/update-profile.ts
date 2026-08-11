import UserModel from "../../../../db/models/user.model.js";
import { AppError } from "../../../../lib/app-error.js";
import { BUCKET_PATHS, uploadFileToBucket } from "../../../../lib/storage.js";
import { bucketFileCleaner } from "../../../../queues/bucket-file-cleaner.js";
import { verifyEmailOTP } from "../../../../redis/auth-session.js";
import { invalidateCachedUser } from "../../../../redis/user-cache.js";
import type { ProfileFormValues } from "../profile.schema.js";

export const updateProfile = async (currentUser: AuthUserType, data: ProfileFormValues) => {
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
  await invalidateCachedUser(currentUser._id.toString());
  const currentImagePath = currentUser.profileImage;
  if (BUCKET_PATHS.some((p) => currentImagePath?.startsWith(p)) && currentImagePath) {
    await bucketFileCleaner.add("bucketFileCleaner", { key: currentImagePath });
  }
};
