import { AppError } from "../../../../lib/app-error.js";
import { revokeAllRedisSessions } from "../../../../redis/auth-session.js";
import { emitSessionsRevoked } from "../../../../types/socket.js";

export const revokeAllSessions = async (userId: string, currentSessionId: string) => {
  const revokedSessionIds = await revokeAllRedisSessions(userId, currentSessionId);
  if (!revokedSessionIds) {
    throw AppError.internal("Something went wrong while revoking your sessions");
  }
  emitSessionsRevoked(userId, revokedSessionIds);
};
