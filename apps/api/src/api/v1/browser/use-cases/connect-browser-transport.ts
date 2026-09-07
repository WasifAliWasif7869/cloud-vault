import { workerRequest } from "../../../../services/rbi-engine/worker-client.js";

export const connectBrowserTransport = async (
  userId: string,
  sessionId: string,
  dtlsParameters: Record<string, unknown>,
) => {
  await workerRequest(`/sessions/${sessionId}/transport/connect`, { ownerId: userId, body: { dtlsParameters } });
};
