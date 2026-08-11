export const serializeSessionForClient = ({
  hashedSessionId,
  deviceDetails,
  geo,
  createdAt,
  lastActivityAt,
}: SessionType & { hashedSessionId: string }) => ({
  sessionId: hashedSessionId,
  createdAt,
  lastActivityAt,
  deviceDetails,
  geo,
});

export type ClientSession = ReturnType<typeof serializeSessionForClient>;
