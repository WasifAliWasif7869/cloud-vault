import { randomUUID } from "node:crypto";
import { rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { types } from "mediasoup";
import type { WebSocket } from "ws";
import { AppError } from "./app-error.ts";
import {
  type DownloadInfo,
  type FileChooserInfo,
  type InputMessage,
  type RejectedDownloadInfo,
  SessionBrowser,
  type TabInfo,
} from "./browser.ts";
import { config } from "./config.ts";
import { Display } from "./display.ts";
import { Capture, type IngestPorts } from "./ffmpeg.ts";
import { allocateClientPort, getRouter, releaseClientPort } from "./mediasoup.ts";

type OutboundMessage =
  | { type: "tabs"; tabs: TabInfo[] }
  | { type: "cursor"; cursor: string }
  | ({ type: "fileChooser" } & FileChooserInfo)
  | ({ type: "download" } & DownloadInfo)
  | ({ type: "downloadRejected" } & RejectedDownloadInfo)
  | { type: "closed" }
  | { type: "clipboard"; text: string };

export type SessionMode = "persistent" | "anonymous";

const profileDirFor = (ownerId: string) =>
  join(config.profile.root, ownerId.replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 64) || "anonymous");

export interface ConsumerInfo {
  id: string;
  producerId: string;
  kind: types.MediaKind;
  rtpParameters: types.RtpParameters;
}

export class Session {
  id: string;
  index: number;
  ownerId: string;
  createdAt: number;
  lastSeenAt: number;
  closing: boolean;
  mode: SessionMode;
  profileDir: string;
  onEnded: (() => void) | undefined;
  display: Display;

  browser: SessionBrowser | null;
  capture: Capture | null;
  plainTransports: types.PlainTransport[];
  producers: Map<types.MediaKind, types.Producer>;

  clientTransport: types.WebRtcTransport | null;
  clientPort: number | null;
  consumers: Map<string, types.Consumer>;
  inputTokens: Set<string>;
  sockets: Set<WebSocket>;

  constructor({
    index,
    ownerId,
    mode,
    onEnded,
  }: {
    index: number;
    ownerId: string;
    mode: SessionMode;
    onEnded?: () => void;
  }) {
    this.id = randomUUID();
    this.mode = mode;
    this.profileDir = mode === "anonymous" ? join(tmpdir(), `rbi-anonymous-${this.id}`) : profileDirFor(ownerId);
    this.onEnded = onEnded;
    this.index = index;
    this.ownerId = ownerId;
    this.createdAt = Date.now();
    this.lastSeenAt = Date.now();
    this.closing = false;

    this.display = new Display({
      number: config.screen.baseDisplay + index,
      width: config.screen.width,
      height: config.screen.height,
      index,
    });

    this.browser = null;
    this.capture = null;
    this.plainTransports = [];
    this.producers = new Map();

    this.clientTransport = null;
    this.clientPort = null;
    this.consumers = new Map();
    this.inputTokens = new Set();
    this.sockets = new Set();
  }

  touch() {
    this.lastSeenAt = Date.now();
  }

  get idleMs() {
    return this.sockets.size > 0 ? 0 : Date.now() - this.lastSeenAt;
  }

  async start() {
    await this.display.start();

    this.browser = new SessionBrowser({
      display: this.display.name,
      sink: this.display.sink,
      label: this.id.slice(0, 8),
      profileDir: this.profileDir,
      ephemeral: this.mode === "anonymous",
      onTabsChanged: (tabs) => this.broadcast({ type: "tabs", tabs }),
      onCursorChanged: (cursor) => this.broadcast({ type: "cursor", cursor }),
      onFileChooser: (chooser) => this.broadcast({ type: "fileChooser", ...chooser }),
      onDownload: (download) => this.broadcast({ type: "download", ...download }),
      onDownloadRejected: (download) => this.broadcast({ type: "downloadRejected", ...download }),
      onClipboard: (text) => this.broadcast({ type: "clipboard", text }),
      onClosed: () => {
        this.broadcast({ type: "closed" });
        this.onEnded?.();
      },
    });
    await this.browser.start();

    const video = await this.#createIngest("video");
    const audio = config.media.audioEnabled ? await this.#createIngest("audio") : null;

    this.capture = new Capture({
      display: this.display.name,
      sink: this.display.sink,
      video,
      audio: audio ?? { rtpPort: 0, rtcpPort: 0 },
      label: this.id.slice(0, 8),
    });
    this.capture.start();

    console.info("session started", { session: this.id, display: this.display.name, owner: this.ownerId });
  }

  async #createIngest(kind: types.MediaKind): Promise<IngestPorts> {
    const transport = await getRouter().createPlainTransport({
      listenInfo: { protocol: "udp", ip: "127.0.0.1" },
      rtcpMux: false,
      comedia: true,
    });
    this.plainTransports.push(transport);

    const isVideo = kind === "video";
    const codec: types.RtpCodecParameters = isVideo
      ? {
          mimeType: "video/H264",
          clockRate: 90000,
          payloadType: config.media.videoPayloadType,
          parameters: {
            "packetization-mode": 1,
            "profile-level-id": "42e01f",
            "level-asymmetry-allowed": 1,
          },
          rtcpFeedback: [
            { type: "nack" },
            { type: "nack", parameter: "pli" },
            { type: "ccm", parameter: "fir" },
            { type: "goog-remb" },
          ],
        }
      : {
          mimeType: "audio/opus",
          clockRate: 48000,
          channels: 2,
          payloadType: config.media.audioPayloadType,
        };

    const producer = await transport.produce({
      kind,
      rtpParameters: {
        codecs: [codec],
        encodings: [{ ssrc: isVideo ? config.media.videoSsrc : config.media.audioSsrc }],
      },
    });

    this.producers.set(kind, producer);

    if (!transport.rtcpTuple) throw new Error(`no rtcp tuple for the ${kind} ingest transport`);
    return { rtpPort: transport.tuple.localPort, rtcpPort: transport.rtcpTuple.localPort };
  }

  async createClientTransport() {
    await this.closeClientTransport();

    this.clientPort = allocateClientPort();
    const transport = await getRouter().createWebRtcTransport({
      listenInfos: [
        { protocol: "udp", ip: "0.0.0.0", announcedAddress: config.rtc.announcedIp, port: this.clientPort },
        { protocol: "tcp", ip: "0.0.0.0", announcedAddress: config.rtc.announcedIp, port: this.clientPort },
      ],
      enableUdp: true,
      enableTcp: true,
      preferUdp: true,
      initialAvailableOutgoingBitrate: 10_000_000,
    });

    this.clientTransport = transport;
    const inputToken = randomUUID();
    this.inputTokens.add(inputToken);
    this.touch();

    return {
      inputToken,
      options: {
        id: transport.id,
        iceParameters: transport.iceParameters,
        iceCandidates: transport.iceCandidates,
        dtlsParameters: transport.dtlsParameters,
      },
    };
  }

  async connectClientTransport(dtlsParameters: types.DtlsParameters) {
    if (!this.clientTransport) throw new Error("no client transport");
    await this.clientTransport.connect({ dtlsParameters });
    this.touch();
  }

  async consume(rtpCapabilities: types.RtpCapabilities): Promise<ConsumerInfo[]> {
    if (!this.clientTransport) throw new Error("no client transport");
    const router = getRouter();
    const consumers: ConsumerInfo[] = [];

    for (const [kind, producer] of this.producers) {
      if (!router.canConsume({ producerId: producer.id, rtpCapabilities })) {
        console.warn("client cannot consume", { session: this.id, kind });
        continue;
      }

      const consumer = await this.clientTransport.consume({
        producerId: producer.id,
        rtpCapabilities,
        paused: true,
      });

      this.consumers.set(consumer.id, consumer);
      consumers.push({
        id: consumer.id,
        producerId: producer.id,
        kind: consumer.kind,
        rtpParameters: consumer.rtpParameters,
      });
    }

    this.touch();
    return consumers;
  }

  async resumeConsumer(consumerId: string) {
    await this.consumers.get(consumerId)?.resume();
    this.touch();
  }

  async closeClientTransport() {
    for (const consumer of this.consumers.values()) consumer.close();
    this.consumers.clear();

    this.clientTransport?.close();
    this.clientTransport = null;
    this.inputTokens.clear();

    if (this.clientPort) {
      releaseClientPort(this.clientPort);
      this.clientPort = null;
    }
  }

  hasInputToken(token: string) {
    return this.inputTokens.has(token);
  }

  attachSocket(socket: WebSocket) {
    this.sockets.add(socket);
    this.touch();
    socket.send(JSON.stringify({ type: "cursor", cursor: this.browser?.cursor ?? "default" }));
    this.browser?.publishTabs();
  }

  detachSocket(socket: WebSocket) {
    this.sockets.delete(socket);
    this.touch();
  }

  broadcast(message: OutboundMessage) {
    const payload = JSON.stringify(message);
    for (const socket of this.sockets) {
      if (socket.readyState === socket.OPEN) socket.send(payload);
    }
  }

  get home() {
    if (!this.browser) throw new AppError(409, "Browser is not running");
    return this.browser.home;
  }

  async handleInput(message: InputMessage) {
    this.touch();
    await this.browser?.handleInput(message);
  }

  async close() {
    if (this.closing) return;
    this.closing = true;

    for (const socket of this.sockets) socket.close();
    this.sockets.clear();

    await this.closeClientTransport();
    this.capture?.stop();
    for (const producer of this.producers.values()) producer.close();
    this.producers.clear();
    for (const transport of this.plainTransports) transport.close();
    this.plainTransports = [];

    await this.browser?.stop();
    await this.display.stop();
    if (this.mode === "anonymous") await rm(this.profileDir, { recursive: true, force: true }).catch(() => {});

    console.info("session closed", { session: this.id, owner: this.ownerId });
  }
}
