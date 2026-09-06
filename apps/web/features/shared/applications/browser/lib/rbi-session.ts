import { useBrowserStore } from "@/stores/use-browser-store";
import { toast } from "sonner";
import { connectBrowserSession } from "./apis";

export type BrowserInputEvent =
  | { type: "mouseMove"; x: number; y: number }
  | {
      type: "mouseClick";
      down: boolean;
      button: "left" | "middle" | "right";
      x: number;
      y: number;
    }
  | { type: "mouseWheel"; x: number; y: number; deltaX: number; deltaY: number }
  | { type: "keyEvent"; down: boolean; key: string }
  | { type: "navigate"; url: string };

const STUN_SERVER = "stun:stun.l.google.com:19302";
const ICE_GATHERING_TIMEOUT = 2000;
const CLOSED_STATES: RTCPeerConnectionState[] = [
  "failed",
  "disconnected",
  "closed",
];

let peerConnection: RTCPeerConnection | null = null;
let inputChannel: RTCDataChannel | null = null;

/**
 * WebRTC buffers ~190ms by default to smooth playback out, which is dead weight
 * for an interactive stream on a local link. Both properties say "drain as fast
 * as jitter allows"; jitterBufferTarget is the current one, playoutDelayHint the
 * legacy name still honoured by older Chrome.
 */
const minimizePlayoutDelay = (connection: RTCPeerConnection) => {
  for (const receiver of connection.getReceivers()) {
    const tunable = receiver as RTCRtpReceiver & {
      jitterBufferTarget?: number | null;
      playoutDelayHint?: number | null;
    };
    tunable.jitterBufferTarget = 0;
    tunable.playoutDelayHint = 0;
  }
};

const waitForIceCandidates = (connection: RTCPeerConnection) =>
  new Promise<void>((resolve) => {
    if (connection.iceGatheringState === "complete") return resolve();

    const timeout = window.setTimeout(finish, ICE_GATHERING_TIMEOUT);

    function finish() {
      window.clearTimeout(timeout);
      connection.removeEventListener("icegatheringstatechange", onStateChange);
      resolve();
    }

    function onStateChange() {
      if (connection.iceGatheringState === "complete") finish();
    }

    connection.addEventListener("icegatheringstatechange", onStateChange);
  });

export const disconnectBrowser = () => {
  inputChannel?.close();
  peerConnection?.close();
  inputChannel = null;
  peerConnection = null;

  const { setConnection, setStream } = useBrowserStore.getState();
  setStream(null);
  setConnection("idle");
};

export const connectBrowser = async () => {
  if (peerConnection) return;

  const { setConnection, setStream } = useBrowserStore.getState();
  setConnection("connecting");

  const connection = new RTCPeerConnection({
    iceServers: [{ urls: STUN_SERVER }],
  });
  peerConnection = connection;

  connection.ontrack = (event) => {
    const [stream] = event.streams;
    if (connection === peerConnection && stream) setStream(stream);
  };

  connection.onconnectionstatechange = () => {
    if (connection !== peerConnection) return;
    if (connection.connectionState === "connected") setConnection("connected");
    else if (CLOSED_STATES.includes(connection.connectionState))
      disconnectBrowser();
  };

  connection.addTransceiver("video", { direction: "recvonly" });
  connection.addTransceiver("audio", { direction: "recvonly" });
  inputChannel = connection.createDataChannel("input");

  try {
    await connection.setLocalDescription(await connection.createOffer());
    await waitForIceCandidates(connection);

    const answer = await connectBrowserSession(
      connection.localDescription as RTCSessionDescriptionInit,
    );
    await connection.setRemoteDescription(answer);
    minimizePlayoutDelay(connection);
  } catch {
    disconnectBrowser();
    toast.error("Could not reach the isolated browser. Please try again.");
  }
};

export const sendBrowserInput = (event: BrowserInputEvent) => {
  if (inputChannel?.readyState !== "open") return;
  inputChannel.send(JSON.stringify(event));
};
