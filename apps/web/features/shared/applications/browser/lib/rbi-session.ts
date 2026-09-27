import { formatBytes } from "@/lib/format";
import { useBrowserStore } from "@/stores/use-browser-store";
import { useWindowsStore } from "@/stores/use-windows-store";
import { Device } from "mediasoup-client";
import type { Transport } from "mediasoup-client/types";
import { toast } from "sonner";
import {
  apiErrorMessage,
  connectBrowserTransport,
  consumeBrowserMedia,
  createBrowserTransport,
  resumeBrowserConsumer,
  saveHomeFile,
  startBrowserSession,
  stopBrowserSession,
} from "./apis";
import { REMOTE_VIEWPORT, type RemoteScreen } from "./browser";
import { showTransferToast } from "./transfers";

export type BrowserInputEvent =
  | { type: "mousemove"; x: number; y: number }
  | {
      type: "mousedown" | "mouseup";
      x: number;
      y: number;
      button: "left" | "middle" | "right";
      clickCount: number;
    }
  | { type: "wheel"; x: number; y: number; deltaX: number; deltaY: number }
  | { type: "keydown" | "keyup"; key: string }
  | { type: "paste"; text: string }
  | { type: "navigate"; url: string }
  | { type: "back" | "forward" | "reload" }
  | { type: "newTab"; url?: string }
  | { type: "switchTab" | "closeTab"; id: string }
  | { type: "chooseFiles"; id: string; paths: string[] }
  | { type: "cancelFileChooser"; id: string };

interface Live {
  sessionId: string;
  transport: Transport;
  socket: WebSocket;
}

let live: Live | null = null;
let connecting: Promise<void> | null = null;
let remoteScreen: RemoteScreen = REMOTE_VIEWPORT;

export const getRemoteScreen = () => remoteScreen;

export const getSessionId = () => live?.sessionId ?? null;

const saveDownload = async (path: string) => {
  const sessionId = getSessionId();
  if (!sessionId) return;
  try {
    const { transferId, name, size } = await saveHomeFile(sessionId, path);
    showTransferToast({
      transferId,
      name,
      loaded: 0,
      total: size,
      status: "transferring",
    });
  } catch (error) {
    toast.error(
      apiErrorMessage(error, "Could not save that file to CloudVault."),
    );
  }
};

const announceDownload = ({ name, path }: { name: string; path: string }) =>
  toast.success(`Downloaded ${name}`, {
    description: "Saved in Home › Downloads.",
    action: {
      label: "Save to CloudVault",
      onClick: () => void saveDownload(path),
    },
    cancel: {
      label: "Show",
      onClick: () => useBrowserStore.getState().setFilesOpen(true),
    },
  });

const teardown = () => {
  live?.socket.close();
  live?.transport.close();
  live = null;

  const { setConnection, setStream, setCursor, setFileChooser } =
    useBrowserStore.getState();
  setFileChooser(null);
  setStream(null);
  setCursor("default");
  setConnection("idle");
};

export const disconnectBrowser = (options?: { keepSession?: boolean }) => {
  const sessionId = live?.sessionId;
  teardown();

  if (sessionId && !options?.keepSession)
    void stopBrowserSession(sessionId).catch(() => {});
};

const establish = async () => {
  const store = useBrowserStore.getState();
  store.setConnection("connecting");

  try {
    const session = await startBrowserSession(
      useBrowserStore.getState().mode ?? "persistent",
    );
    remoteScreen = session.screen ?? REMOTE_VIEWPORT;

    const device = new Device();
    await device.load({ routerRtpCapabilities: session.routerRtpCapabilities });

    const { transport: options, inputUrl } = await createBrowserTransport(
      session.sessionId,
    );
    const transport = device.createRecvTransport(options);

    transport.on("connect", ({ dtlsParameters }, callback, errback) => {
      connectBrowserTransport(session.sessionId, dtlsParameters)
        .then(() => callback())
        .catch(errback);
    });

    transport.on("connectionstatechange", (state) => {
      if (state === "connected")
        useBrowserStore.getState().setConnection("connected");
      if (state === "failed" || state === "closed") disconnectBrowser();
    });

    const consumerOptions = await consumeBrowserMedia(
      session.sessionId,
      device.rtpCapabilities,
    );
    const stream = new MediaStream();

    for (const options of consumerOptions) {
      const consumer = await transport.consume(options);
      stream.addTrack(consumer.track);

      const receiver = consumer.rtpReceiver as
        | (RTCRtpReceiver & {
            jitterBufferTarget?: number | null;
            playoutDelayHint?: number | null;
          })
        | undefined;
      if (receiver) {
        try {
          receiver.jitterBufferTarget = 0;
          receiver.playoutDelayHint = 0;
        } catch {}
      }

      await resumeBrowserConsumer(session.sessionId, consumer.id);
    }

    const socket = new WebSocket(inputUrl);
    socket.addEventListener("message", (event) => {
      const message = JSON.parse(event.data as string) as
        | {
            type: "tabs";
            tabs: { id: string; title: string; url: string; active: boolean }[];
          }
        | { type: "cursor"; cursor: string }
        | {
            type: "fileChooser";
            id: string;
            multiple: boolean;
            accept: string;
          }
        | { type: "download"; name: string; path: string }
        | {
            type: "downloadRejected";
            name: string;
            size: number;
            available: number;
          }
        | { type: "closed" }
        | { type: "clipboard"; text: string };

      const state = useBrowserStore.getState();
      if (message.type === "cursor") state.setCursor(message.cursor);
      if (message.type === "download") announceDownload(message);
      if (message.type === "downloadRejected") {
        toast.error(`${message.name} was not downloaded`, {
          description: `It needs ${formatBytes(message.size)}, but only ${formatBytes(message.available)} of your storage is free.`,
        });
      }
      if (message.type === "clipboard") {
        void navigator.clipboard
          .writeText(message.text)
          .catch(() =>
            toast.error(
              "Allow clipboard access to copy from the remote browser.",
            ),
          );
      }
      if (message.type === "closed") {
        useWindowsStore.getState().closeWindow("browser");
      }
      if (message.type === "fileChooser") {
        const { id, multiple, accept } = message;
        state.setFileChooser({ id, multiple, accept });
      }
      if (message.type === "tabs") {
        state.syncRemoteTabs(
          message.tabs.map(({ id, title, url }) => ({ id, title, url })),
          message.tabs.find((tab) => tab.active)?.id ?? null,
        );
      }
    });
    socket.addEventListener("close", () => {
      if (live?.socket === socket) disconnectBrowser();
    });

    await new Promise<void>((resolve, reject) => {
      socket.addEventListener("open", () => resolve(), { once: true });
      socket.addEventListener(
        "error",
        () => reject(new Error("input channel failed")),
        { once: true },
      );
    });

    live = { sessionId: session.sessionId, transport, socket };
    useBrowserStore.getState().setStream(stream);
  } catch (error) {
    teardown();
    const message =
      error instanceof Error && error.message.includes("in use")
        ? "All browser sessions are in use. Please try again shortly."
        : "Could not reach the isolated browser. Please try again.";
    toast.error(message);
  }
};

/**
 * A session is provisioned lazily — the first address the user opens pays for
 * it, so opening the app or a new tab costs nothing on the backend.
 */
export const connectBrowser = async () => {
  if (live) return;
  connecting ??= establish().finally(() => {
    connecting = null;
  });
  return connecting;
};

export const openUrl = async (url: string) => {
  const store = useBrowserStore.getState();
  if (store.activeTabId) store.navigate(store.activeTabId, url);

  await connectBrowser();
  sendBrowserInput({ type: "navigate", url });
};

export const sendBrowserInput = (event: BrowserInputEvent) => {
  if (live?.socket.readyState !== WebSocket.OPEN) return;
  live.socket.send(JSON.stringify(event));
};
