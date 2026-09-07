import type { types } from "mediasoup";
import * as mediasoup from "mediasoup";
import { config } from "./config.ts";

export const MEDIA_CODECS: types.RtpCodecCapability[] = [
  {
    kind: "video",
    mimeType: "video/H264",
    clockRate: 90000,
    preferredPayloadType: config.media.videoPayloadType,
    parameters: {
      "packetization-mode": 1,
      "profile-level-id": "42e01f",
      "level-asymmetry-allowed": 1,
    },
  },
  {
    kind: "audio",
    mimeType: "audio/opus",
    clockRate: 48000,
    channels: 2,
    preferredPayloadType: config.media.audioPayloadType,
  },
];

let worker: types.Worker | null = null;
let router: types.Router | null = null;

export const startMediasoup = async () => {
  worker = await mediasoup.createWorker({
    rtcMinPort: config.rtc.workerPortMin,
    rtcMaxPort: config.rtc.workerPortMax,
  });

  worker.on("died", () => {
    console.error("mediasoup worker died");
    process.exit(1);
  });

  router = await worker.createRouter({ mediaCodecs: MEDIA_CODECS });
  console.info("mediasoup ready", { ports: `${config.rtc.workerPortMin}-${config.rtc.workerPortMax}` });
  return router;
};

export const getRouter = () => {
  if (!router) throw new Error("mediasoup router is not started");
  return router;
};

/**
 * Client-facing ports are handed out explicitly so the compose file can publish
 * exactly one known range, however many sessions are running.
 */
const takenPorts = new Set<number>();

export const allocateClientPort = () => {
  for (let port = config.rtc.clientPortMin; port <= config.rtc.clientPortMax; port++) {
    if (takenPorts.has(port)) continue;
    takenPorts.add(port);
    return port;
  }
  throw new Error("no client media ports available");
};

export const releaseClientPort = (port: number) => takenPorts.delete(port);
