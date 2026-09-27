import { acquireContainer } from "../../../../services/rbi-engine/container-manager.js";
import { workerRequest } from "../../../../services/rbi-engine/worker-client.js";
import type { StartSessionParams } from "../browser.schema.js";
import type { BrowserSession } from "../browser.types.js";
import { getBrowserStorage } from "../browser-transfers.js";

export const startBrowserSession = async (user: AuthUserType, mode: StartSessionParams["mode"]) => {
  const userId = user._id.toString();
  const container = await acquireContainer(userId);
  const session = await workerRequest<BrowserSession>(container.workerUrl, "/sessions", {
    ownerId: userId,
    body: { mode },
    storageBytes: await getBrowserStorage(user),
  });

  return {
    ...session,
    inputBaseUrl: container.inputUrl,
  };
};
