import { workerRequest } from "../../../../services/rbi-engine/worker-client.js";
import type { ConsumerOptions, RtpCapabilities } from "../browser.types.js";

export const consumeBrowserMedia = async (userId: string, sessionId: string, rtpCapabilities: RtpCapabilities) => {
  const { consumers } = await workerRequest<{ consumers: ConsumerOptions[] }>(`/sessions/${sessionId}/consume`, {
    ownerId: userId,
    body: { rtpCapabilities },
  });

  return consumers;
};

export const resumeBrowserConsumer = async (userId: string, sessionId: string, consumerId: string) => {
  await workerRequest(`/sessions/${sessionId}/consume/resume`, { ownerId: userId, body: { consumerId } });
};
