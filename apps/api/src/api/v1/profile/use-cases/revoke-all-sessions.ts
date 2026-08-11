import { AppError } from "../../../../lib/app-error.js";
import { revokeAllRedisSessions } from "../../../../redis/auth-session.js";

export const revokeAllSessions = async (userId: string, currentSessionId: string) => {
  const revoked = await revokeAllRedisSessions(userId, currentSessionId);
  if (!revoked) {
    throw AppError.internal("Something went wrong while revoking your sessions");
  }
};
