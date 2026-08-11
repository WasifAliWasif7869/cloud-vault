import { BUCKET_PATHS, generateSignedUrl } from "../../../../lib/storage.js";

export const getProfile = async (user: AuthUserType) => {
  if (user.profileImage && BUCKET_PATHS.some((p) => user.profileImage?.startsWith(p))) {
    user.profileImage = await generateSignedUrl(user.profileImage);
  }
  return user;
};
