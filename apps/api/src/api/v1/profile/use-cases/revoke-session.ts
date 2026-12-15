import { AppError } from "../../../../lib/app-error.js";
import { getSessionDetails, revokeRedisSession } from "../../../../redis/auth-session.js";
import { emitSessionsRevoked } from "../../../../types/socket.js";

export const revokeSession = async ({
  userId,
  currentSessionId,
  sessionId,
}: {
  userId: string;
  currentSessionId: string;
  sessionId: string;
}) => {
  const session = await getSessionDetails(sessionId);
  if (!session || session.userId !== userId) {
    throw AppError.notFound("Session not found");
  }
  if (sessionId === currentSessionId) {
    throw AppError.badRequest("Use logout to end the session you are currently signed in with");
  }
  const result = await revokeRedisSession({ hashedSessionId: sessionId, userId });
  if (!result) {
    throw AppError.internal("Something went wrong while revoking the session");
  }
  emitSessionsRevoked(userId, [sessionId]);
};
