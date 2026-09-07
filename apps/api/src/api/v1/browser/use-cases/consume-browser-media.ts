import { AppError } from "../../../../lib/app-error.js";
import { getContainer } from "../../../../services/rbi-engine/container-manager.js";
import { workerRequest } from "../../../../services/rbi-engine/worker-client.js";
import type { ConsumerOptions, RtpCapabilities } from "../browser.types.js";

export const consumeBrowserMedia = async (userId: string, sessionId: string, rtpCapabilities: RtpCapabilities) => {
  const container = getContainer(userId);
  if (!container) throw AppError.notFound("Browser session not found");

  const { consumers } = await workerRequest<{ consumers: ConsumerOptions[] }>(
    container.workerUrl,
    `/sessions/${sessionId}/consume`,
    { ownerId: userId, body: { rtpCapabilities } },
  );

  return consumers;
};

export const resumeBrowserConsumer = async (userId: string, sessionId: string, consumerId: string) => {
  const container = getContainer(userId);
  if (!container) throw AppError.notFound("Browser session not found");

  await workerRequest(container.workerUrl, `/sessions/${sessionId}/consume/resume`, {
    ownerId: userId,
    body: { consumerId },
  });
};
