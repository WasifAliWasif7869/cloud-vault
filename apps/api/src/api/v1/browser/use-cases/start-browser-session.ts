import { config } from "../../../../config/index.js";
import { workerRequest } from "../../../../services/rbi-engine/worker-client.js";
import type { BrowserSession } from "../browser.types.js";

/**
 * Starts (or rejoins) the caller's own isolated browser. The worker keys
 * sessions by owner, so a reconnect lands back on the same tabs rather than
 * booting a second browser.
 */
export const startBrowserSession = async (userId: string) => {
  const session = await workerRequest<BrowserSession>("/sessions", { ownerId: userId, body: {} });

  return {
    ...session,
    // Set by the client on every request against this session.
    inputBaseUrl: config.rbi.inputUrl,
  };
};
