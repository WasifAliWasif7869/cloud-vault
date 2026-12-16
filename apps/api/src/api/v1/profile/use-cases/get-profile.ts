import { getUserLimits } from "../../../../lib/limits/index.js";
import { BUCKET_PATHS, generateSignedUrl } from "../../../../lib/storage.js";

export const getProfile = async (user: AuthUserType) => {
  if (user.profileImage && BUCKET_PATHS.some((p) => user.profileImage?.startsWith(p))) {
    user.profileImage = await generateSignedUrl(user.profileImage);
  }
  const limits = getUserLimits(user);
  const { limitOverrides: _limitOverrides, suspendedReason: _suspendedReason, ...profile } = user;
  return {
    ...profile,
    subscription: { ...user.subscription, totalStorageBytes: limits.storageBytes },
    limits,
  };
};
