import { MediaStreamTrack, RTCPeerConnection, type RTCSessionDescriptionInit } from "werift";
import { RBI_STUN_SERVER } from "../../config/constants.js";
import { AppError } from "../../lib/app-error.js";
import { tryFn } from "../../lib/global-functions.js";
import { dispatchInputEvent, getBrowserCdpSession } from "./browser-session.js";
import { rbiInputEventSchema } from "./input-events.js";
import { addMediaSubscriber, removeMediaSubscriber, startMediaPipeline } from "./media-pipeline.js";

const CLOSED_STATES = ["closed", "failed", "disconnected"];

export const createRbiSession = async (offer: RTCSessionDescriptionInit) => {
  const [browserError, session] = await tryFn(() => getBrowserCdpSession());
  if (browserError) throw AppError.internal("Failed to start the isolated browser");

  startMediaPipeline();

  const peerConnection = new RTCPeerConnection({ iceServers: [{ urls: RBI_STUN_SERVER }] });
  const videoTrack = new MediaStreamTrack({ kind: "video" });
  const audioTrack = new MediaStreamTrack({ kind: "audio" });
  peerConnection.addTrack(videoTrack);
  peerConnection.addTrack(audioTrack);

  const subscriber = { videoTrack, audioTrack };
  addMediaSubscriber(subscriber);

  peerConnection.onDataChannel.subscribe((channel) => {
    channel.onMessage.subscribe(async (data) => {
      const [parseError, payload] = await tryFn(async () => JSON.parse(data.toString()));
      if (parseError) return;

      const event = rbiInputEventSchema.safeParse(payload);
      if (!event.success) return;

      const [error] = await tryFn(() => dispatchInputEvent(session, event.data));
      if (error) console.error(error);
    });
  });

  peerConnection.connectionStateChange.subscribe((state) => {
    if (!CLOSED_STATES.includes(state)) return;
    removeMediaSubscriber(subscriber);
    peerConnection.close();
  });

  await peerConnection.setRemoteDescription(offer);
  await peerConnection.setLocalDescription();

  const answer = peerConnection.localDescription;
  if (!answer) {
    removeMediaSubscriber(subscriber);
    throw AppError.internal("Failed to negotiate the browser session");
  }

  return { type: answer.type, sdp: answer.sdp };
};
