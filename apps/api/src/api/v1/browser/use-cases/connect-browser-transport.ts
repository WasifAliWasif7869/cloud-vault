import { AppError } from "../../../../lib/app-error.js";
import { getContainer } from "../../../../services/rbi-engine/container-manager.js";
import { workerRequest } from "../../../../services/rbi-engine/worker-client.js";

export const connectBrowserTransport = async (
  userId: string,
  sessionId: string,
  dtlsParameters: Record<string, unknown>,
) => {
  const container = getContainer(userId);
  if (!container) throw AppError.notFound("Browser session not found");

  await workerRequest(container.workerUrl, `/sessions/${sessionId}/transport/connect`, {
    ownerId: userId,
    body: { dtlsParameters },
  });
};
