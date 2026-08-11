import { getUserSessions } from "../../../../redis/auth-session.js";
import { serializeSessionForClient } from "../profile.serializer.js";

export const listSessions = async (userId: string, currentSessionId: string) => {
  const sessions = await getUserSessions(userId);

  return sessions
    .map((session) => ({
      ...serializeSessionForClient(session),
      isCurrentSession: session.hashedSessionId === currentSessionId,
    }))
    .sort((a, b) => {
      if (a.isCurrentSession !== b.isCurrentSession) return a.isCurrentSession ? -1 : 1;
      return b.lastActivityAt - a.lastActivityAt;
    });
};
