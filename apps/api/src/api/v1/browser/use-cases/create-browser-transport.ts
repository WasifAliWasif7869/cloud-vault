import { AppError } from "../../../../lib/app-error.js";
import { getContainer } from "../../../../services/rbi-engine/container-manager.js";
import { workerRequest } from "../../../../services/rbi-engine/worker-client.js";
import type { ClientTransportOptions } from "../browser.types.js";

export const createBrowserTransport = async (userId: string, sessionId: string) => {
  const container = getContainer(userId);
  if (!container) throw AppError.notFound("Browser session not found");

  const { inputToken, ...transport } = await workerRequest<ClientTransportOptions>(
    container.workerUrl,
    `/sessions/${sessionId}/transport`,
    { ownerId: userId, body: {} },
  );

  // The token is what lets this browser — and only this browser — open the
  // worker's input socket, which is otherwise reachable by any local page.
  const inputUrl = `${container.inputUrl}?token=${encodeURIComponent(inputToken)}`;

  return { transport, inputUrl };
};
