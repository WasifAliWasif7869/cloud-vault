export type RtpCapabilities = Record<string, unknown>;

export interface BrowserBookmark {
  bookmarkId: string;
  title: string;
  url: string;
}

export interface RemoteScreen {
  width: number;
  height: number;
}

export interface BrowserSession {
  sessionId: string;
  routerRtpCapabilities: RtpCapabilities;
  screen: RemoteScreen;
}

export interface ClientTransportOptions {
  id: string;
  iceParameters: unknown;
  iceCandidates: unknown[];
  dtlsParameters: unknown;
  inputToken: string;
}

export interface ConsumerOptions {
  id: string;
  producerId: string;
  kind: "audio" | "video";
  rtpParameters: Record<string, unknown>;
}

export interface HomeEntry {
  name: string;
  path: string;
  kind: "file" | "folder";
  size: number;
  modifiedAt: string;
}

export interface HomeListing {
  path: string;
  entries: HomeEntry[];
}
