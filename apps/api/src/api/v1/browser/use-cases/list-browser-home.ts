import { AppError } from "../../../../lib/app-error.js";
import { getContainer } from "../../../../services/rbi-engine/container-manager.js";
import { workerRequest } from "../../../../services/rbi-engine/worker-client.js";
import type { HomeListing } from "../browser.types.js";
import { getBrowserStorage } from "../browser-transfers.js";

export const listBrowserHome = async (user: AuthUserType, sessionId: string, path: string) => {
  const userId = user._id.toString();
  const container = getContainer(userId);
  if (!container) throw AppError.notFound("Browser session not found");

  return workerRequest<HomeListing>(
    container.workerUrl,
    `/sessions/${sessionId}/home?path=${encodeURIComponent(path)}`,
    { ownerId: userId, storageBytes: await getBrowserStorage(user) },
  );
};
