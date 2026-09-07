import { acquireContainer } from "../../../../services/rbi-engine/container-manager.js";
import { workerRequest } from "../../../../services/rbi-engine/worker-client.js";
import type { BrowserSession } from "../browser.types.js";

/**
 * Starts (or rejoins) the caller's own isolated browser. Each user gets a
 * dedicated container, launched on demand; a reconnect reuses it and lands back
 * on the same tabs rather than booting a second browser.
 */
export const startBrowserSession = async (userId: string) => {
  const container = await acquireContainer(userId);
  const session = await workerRequest<BrowserSession>(container.workerUrl, "/sessions", { ownerId: userId, body: {} });

  return {
    ...session,
    // Set by the client on every request against this session.
    inputBaseUrl: container.inputUrl,
  };
};
