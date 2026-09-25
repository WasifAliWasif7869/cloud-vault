import { acquireContainer } from "../../../../services/rbi-engine/container-manager.js";
import { workerRequest } from "../../../../services/rbi-engine/worker-client.js";
import type { StartSessionParams } from "../browser.schema.js";
import type { BrowserSession } from "../browser.types.js";

export const startBrowserSession = async (userId: string, mode: StartSessionParams["mode"]) => {
  const container = await acquireContainer(userId);
  const session = await workerRequest<BrowserSession>(container.workerUrl, "/sessions", {
    ownerId: userId,
    body: { mode },
  });

  return {
    ...session,
    inputBaseUrl: container.inputUrl,
  };
};
