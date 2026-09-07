import { AppError } from "../../../../lib/app-error.js";
import { getContainer, releaseContainer } from "../../../../services/rbi-engine/container-manager.js";
import { workerRequest } from "../../../../services/rbi-engine/worker-client.js";

export const stopBrowserSession = async (userId: string, sessionId: string) => {
  const container = getContainer(userId);
  if (!container) throw AppError.notFound("Browser session not found");

  // Close the session gracefully inside the worker, then tear the whole
  // container down — one container is one user, so nothing else needs it.
  await workerRequest(container.workerUrl, `/sessions/${sessionId}`, { ownerId: userId, method: "DELETE" }).catch(
    () => {},
  );
  await releaseContainer(userId);
};
