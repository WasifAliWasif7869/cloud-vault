import { del, get, post } from "@/lib/axios";
import type { BrowserMode } from "@/stores/use-browser-store";
import { isAxiosError } from "axios";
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

export const startBrowserSession = async (mode: BrowserMode) =>
  (await post<StartSessionResponse>("/browser/session", { mode })).data.session;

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

export interface HomeEntry {
  name: string;
  path: string;
  kind: "file" | "folder";
  size: number;
  modifiedAt: string;
}

interface HomeListingResponse extends BaseApiResponse {
  path: string;
  entries: HomeEntry[];
}

interface ImportHomeFilesResponse extends BaseApiResponse {
  paths: string[];
}

export interface BrowserTransfer {
  transferId: string;
  name: string;
  loaded: number;
  total: number;
  status: "transferring" | "saved" | "exist" | "cancelled" | "failed";
  documentId?: string;
  error?: string;
}

interface SaveHomeFileResponse extends BaseApiResponse {
  transferId: string;
  name: string;
  size: number;
}

export const listBrowserHome = async (sessionId: string, path: string) =>
  (
    await get<HomeListingResponse>("/browser/home", {
      params: { sessionId, path },
    })
  ).data;

export const importHomeFiles = async (
  sessionId: string,
  documentIds: string[],
) =>
  (
    await post<ImportHomeFilesResponse>("/browser/home/import", {
      sessionId,
      documentIds,
    })
  ).data.paths;

export const saveHomeFile = async (sessionId: string, path: string) =>
  (await post<SaveHomeFileResponse>("/browser/home/save", { sessionId, path }))
    .data;

export const apiErrorMessage = (error: unknown, fallback: string) =>
  (isAxiosError<BaseApiResponse>(error)
    ? error.response?.data.message
    : undefined) ?? fallback;

export const cancelHomeSave = async (transferId: string) =>
  del("/browser/home/save", { data: { transferId } });
