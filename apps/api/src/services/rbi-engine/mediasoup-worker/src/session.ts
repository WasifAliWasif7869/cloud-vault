import { randomUUID } from "node:crypto";
import type { types } from "mediasoup";
import type { WebSocket } from "ws";
import { type InputMessage, SessionBrowser, type TabInfo } from "./browser.ts";
import { config } from "./config.ts";
import { Display } from "./display.ts";
import { Capture, type IngestPorts } from "./ffmpeg.ts";
import { allocateClientPort, getRouter, releaseClientPort } from "./mediasoup.ts";

type OutboundMessage = { type: "tabs"; tabs: TabInfo[] } | { type: "cursor"; cursor: string };

export interface ConsumerInfo {
  id: string;
  producerId: string;
  kind: types.MediaKind;
  rtpParameters: types.RtpParameters;
}

/**
 * Everything one user owns: an X display, an audio sink, a Chromium, two FFmpeg
 * processes, two mediasoup producers, and the transports their browser consumes
 * through. Sessions share only the mediasoup router, which forwards packets and
 * holds no cross-session state.
 */
export class Session {
  id: string;
  index: number;
  ownerId: string;
  createdAt: number;
  lastSeenAt: number;
  closing: boolean;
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

  constructor({ index, ownerId }: { index: number; ownerId: string }) {
    this.id = randomUUID();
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
      onTabsChanged: (tabs) => this.broadcast({ type: "tabs", tabs }),
      onCursorChanged: (cursor) => this.broadcast({ type: "cursor", cursor }),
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

  /**
   * `comedia: true` lets mediasoup learn FFmpeg's source address from the first
   * packet; `rtcpMux: false` keeps RTCP on its own port, which is what carries
   * the sender reports that keep audio and video in sync.
   */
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

    // rtcpMux is off, so mediasoup binds a second port and rtcpTuple is set at
    // creation. Asserting it here turns a silent misconfiguration into an error
    // instead of an FFmpeg command pointed at `rtcpport=undefined`.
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

      // Paused first, resumed once the client is ready: this is what makes the
      // first frame a keyframe instead of mid-GOP garbage.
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

    console.info("session closed", { session: this.id, owner: this.ownerId });
  }
}
