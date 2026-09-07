import { del, post } from "@/lib/axios";
import type {
  ConsumerOptions,
  DtlsParameters,
  RtpCapabilities,
  TransportOptions,
} from "mediasoup-client/types";

interface RemoteBrowserSession {
  sessionId: string;
  routerRtpCapabilities: RtpCapabilities;
  screen: { width: number; height: number };
}

interface StartSessionResponse extends BaseApiResponse {
  session: RemoteBrowserSession;
}

interface CreateTransportResponse extends BaseApiResponse {
  transport: TransportOptions;
  inputUrl: string;
}

interface ConsumeResponse extends BaseApiResponse {
  consumers: ConsumerOptions[];
}

export const startBrowserSession = async () =>
  (await post<StartSessionResponse>("/browser/session")).data.session;

export const stopBrowserSession = async (sessionId: string) =>
  del("/browser/session", { data: { sessionId } });

export const createBrowserTransport = async (sessionId: string) =>
  (await post<CreateTransportResponse>("/browser/transport", { sessionId }))
    .data;

export const connectBrowserTransport = async (
  sessionId: string,
  dtlsParameters: DtlsParameters,
) => post("/browser/transport/connect", { sessionId, dtlsParameters });

export const consumeBrowserMedia = async (
  sessionId: string,
  rtpCapabilities: RtpCapabilities,
) =>
  (
    await post<ConsumeResponse>("/browser/consume", {
      sessionId,
      rtpCapabilities,
    })
  ).data.consumers;

export const resumeBrowserConsumer = async (
  sessionId: string,
  consumerId: string,
) => post("/browser/consume/resume", { sessionId, consumerId });
