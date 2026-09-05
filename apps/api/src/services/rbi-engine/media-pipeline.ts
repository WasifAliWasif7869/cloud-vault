import { type ChildProcess, spawn } from "node:child_process";
import { createSocket, type Socket } from "node:dgram";
import { type MediaStreamTrack, RtpPacket } from "werift";
import { RBI_AUDIO_RTP_PORT, RBI_RESOLUTION, RBI_VIDEO_RTP_PORT } from "../../config/constants.js";
import { config } from "../../config/index.js";

export interface MediaSubscriber {
  videoTrack: MediaStreamTrack;
  audioTrack: MediaStreamTrack;
}

const subscribers = new Set<MediaSubscriber>();

let sockets: Socket[] = [];
let ffmpeg: ChildProcess | null = null;

const ffmpegArgs = [
  "-f",
  "avfoundation",
  "-r",
  "30",
  "-i",
  config.rbi.captureDevice,
  "-map",
  "0:v",
  "-s",
  RBI_RESOLUTION,
  "-c:v",
  "libvpx",
  "-b:v",
  "2M",
  "-g",
  "30",
  "-deadline",
  "realtime",
  "-cpu-used",
  "4",
  "-f",
  "rtp",
  "-payload_type",
  "96",
  `rtp://127.0.0.1:${RBI_VIDEO_RTP_PORT}`,
  "-map",
  "0:a",
  "-c:a",
  "libopus",
  "-b:a",
  "128k",
  "-f",
  "rtp",
  "-payload_type",
  "97",
  `rtp://127.0.0.1:${RBI_AUDIO_RTP_PORT}`,
];

const listenForRtp = (port: number, kind: "video" | "audio") => {
  const socket = createSocket("udp4");
  socket.on("message", (message) => {
    for (const subscriber of subscribers) {
      const track = kind === "video" ? subscriber.videoTrack : subscriber.audioTrack;
      track.writeRtp(RtpPacket.deSerialize(message));
    }
  });
  socket.on("error", (error) => console.error(error));
  socket.bind(port);
  return socket;
};

export const startMediaPipeline = () => {
  if (!sockets.length) {
    sockets = [listenForRtp(RBI_VIDEO_RTP_PORT, "video"), listenForRtp(RBI_AUDIO_RTP_PORT, "audio")];
  }
  if (ffmpeg) return;

  ffmpeg = spawn("ffmpeg", ffmpegArgs);
  ffmpeg.on("error", (error) => console.error(error));
  ffmpeg.on("close", () => {
    ffmpeg = null;
  });
};

export const addMediaSubscriber = (subscriber: MediaSubscriber) => {
  subscribers.add(subscriber);
};

export const removeMediaSubscriber = (subscriber: MediaSubscriber) => {
  subscribers.delete(subscriber);
};
