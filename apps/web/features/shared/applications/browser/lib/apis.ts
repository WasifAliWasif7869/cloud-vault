import { del, get, post } from "@/lib/axios";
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

export interface BrowserBookmark {
  bookmarkId: string;
  title: string;
  url: string;
}

export interface BookmarkPayload {
  title: string;
  url: string;
}

interface BookmarksResponse extends BaseApiResponse {
  bookmarks: BrowserBookmark[];
}

interface BookmarkResponse extends BaseApiResponse {
  bookmark: BrowserBookmark;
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

export const listBrowserBookmarks = async () =>
  (await get<BookmarksResponse>("/browser/bookmarks")).data.bookmarks;

export const createBrowserBookmark = async (payload: BookmarkPayload) =>
  (await post<BookmarkResponse, BookmarkPayload>("/browser/bookmarks", payload))
    .data.bookmark;

export const deleteBrowserBookmark = async (bookmarkId: string) =>
  del("/browser/bookmarks", { data: { bookmarkId } });
