import { workerRequest } from "../../../../services/rbi-engine/worker-client.js";

export const stopBrowserSession = async (userId: string, sessionId: string) => {
  await workerRequest(`/sessions/${sessionId}`, { ownerId: userId, method: "DELETE" });
};
