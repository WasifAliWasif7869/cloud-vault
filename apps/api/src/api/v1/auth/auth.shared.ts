import { AppError } from "../../../lib/app-error.js";

export const assertNotSuspended = (user: { suspendedAt?: Date | null }) => {
  if (user.suspendedAt) {
    throw AppError.forbidden("This account has been suspended. Contact support if you think this is a mistake.");
  }
};
