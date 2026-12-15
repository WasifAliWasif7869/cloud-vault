import UserModel from "../../../../db/models/user.model.js";
import { AppError } from "../../../../lib/app-error.js";
import { invalidateCachedUser } from "../../../../redis/user-cache.js";

export const completeTour = async (userId: string) => {
  const user = await UserModel.findByIdAndUpdate(
    userId,
    { $set: { tourCompletedAt: new Date() } },
    { new: true, lean: true },
  ).select("tourCompletedAt");
  if (!user) throw AppError.notFound("User not found");

  await invalidateCachedUser(userId);
  return user.tourCompletedAt;
};
