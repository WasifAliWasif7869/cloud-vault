import { createSocket, type Socket } from "node:dgram";
import { type MediaStreamTrack, RtpPacket } from "werift";
import { RBI_AUDIO_RTP_PORT, RBI_VIDEO_RTP_PORT } from "../../config/constants.js";

export interface MediaSubscriber {
  videoTrack: MediaStreamTrack;
  audioTrack: MediaStreamTrack;
}

const subscribers = new Set<MediaSubscriber>();

let sockets: Socket[] = [];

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

export const startMediaReceiver = () => {
  if (sockets.length) return;
  sockets = [listenForRtp(RBI_VIDEO_RTP_PORT, "video"), listenForRtp(RBI_AUDIO_RTP_PORT, "audio")];
};

export const addMediaSubscriber = (subscriber: MediaSubscriber) => {
  subscribers.add(subscriber);
};

export const removeMediaSubscriber = (subscriber: MediaSubscriber) => {
  subscribers.delete(subscriber);
};
