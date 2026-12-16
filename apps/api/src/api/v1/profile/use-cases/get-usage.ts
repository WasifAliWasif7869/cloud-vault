import { getDailyUsage, getUserLimits } from "../../../../lib/limits/index.js";

export const getUsage = async (user: AuthUserType) => ({
  limits: getUserLimits(user),
  today: await getDailyUsage(user._id),
  resetsAt: new Date(new Date().setUTCHours(24, 0, 0, 0)).toISOString(),
});
