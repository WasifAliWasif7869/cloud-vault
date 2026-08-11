import { AppError } from "../../../../lib/app-error.js";
import { revokeRedisSession } from "../../../../redis/auth-session.js";
import { emitSessionsRevoked } from "../../../../types/socket.js";

export const logout = async (hashedSessionId: string, userId: string) => {
  const result = await revokeRedisSession({ hashedSessionId, userId });
  if (!result) {
    throw AppError.internal("Something went wrong while logging out");
  }
  emitSessionsRevoked(userId, [hashedSessionId]);
};
