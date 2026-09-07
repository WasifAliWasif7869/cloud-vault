import { config } from "../../../../config/index.js";
import { workerRequest } from "../../../../services/rbi-engine/worker-client.js";
import type { ClientTransportOptions } from "../browser.types.js";

export const createBrowserTransport = async (userId: string, sessionId: string) => {
  const { inputToken, ...transport } = await workerRequest<ClientTransportOptions>(`/sessions/${sessionId}/transport`, {
    ownerId: userId,
    body: {},
  });

  // The token is what lets this browser — and only this browser — open the
  // worker's input socket, which is otherwise reachable by any local page.
  const inputUrl = `${config.rbi.inputUrl}?token=${encodeURIComponent(inputToken)}`;

  return { transport, inputUrl };
};
