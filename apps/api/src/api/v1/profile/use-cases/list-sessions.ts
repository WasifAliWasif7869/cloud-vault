import { getUserSessions } from "../../../../redis/auth-session.js";

export const listSessions = async (userId: string, currentSessionId: string) => {
  const sessions = await getUserSessions(userId);

  return sessions
    .map(({ hashedSessionId, deviceDetails, geo, createdAt, lastActivityAt }) => ({
      sessionId: hashedSessionId,
      isCurrentSession: hashedSessionId === currentSessionId,
      createdAt,
      lastActivityAt,
      deviceDetails,
      geo,
    }))
    .sort((a, b) => {
      if (a.isCurrentSession !== b.isCurrentSession) return a.isCurrentSession ? -1 : 1;
      return b.lastActivityAt - a.lastActivityAt;
    });
};
