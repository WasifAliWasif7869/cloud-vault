"use client";

import { useBrowserStore } from "@/stores/use-browser-store";
import { useEffect, useRef, type MouseEvent, type WheelEvent } from "react";
import { toast } from "sonner";
import {
  getRemoteCoords,
  isToggleBookmarksCombo,
  NATIVE_CHROME_UI,
} from "../lib/browser";
import { getRemoteScreen, sendBrowserInput } from "../lib/rbi-session";

const KEY_LISTENER_OPTIONS: AddEventListenerOptions = {
  passive: false,
  capture: true,
};

const SWALLOWED = new Set(["Tab", "F5", "F11", " "]);

const MODIFIERS = new Set(["Control", "Shift", "Alt", "Meta"]);

const isMac = () =>
  typeof navigator !== "undefined" &&
  /Mac|iPhone|iPad/i.test(navigator.userAgent);

const remoteKey = (key: string) =>
  key === "Meta" && isMac() ? "Control" : key;

const isPasteCombo = (event: KeyboardEvent) =>
  (event.metaKey || event.ctrlKey) &&
  !event.altKey &&
  event.key.toLowerCase() === "v";

const mouseButton = (button: number) => {
  if (button === 2) return "right" as const;
  if (button === 1) return "middle" as const;
  return "left" as const;
};

export default function BrowserScreen({ stream }: { stream: MediaStream }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const surfaceRef = useRef<HTMLDivElement>(null);
  const cursor = useBrowserStore((state) => state.cursor);
  const setKeyboardCaptured = useBrowserStore(
    (state) => state.setKeyboardCaptured,
  );

  useEffect(() => {
    const video = videoRef.current;
    if (video && video.srcObject !== stream) video.srcObject = stream;
  }, [stream]);

  useEffect(() => {
    const surface = surfaceRef.current;
    if (!surface) return;

    const held = new Set<string>();
    const releaseHeld = () => {
      for (const key of held) sendBrowserInput({ type: "keyup", key });
      held.clear();
    };

    const paste = async () => {
      try {
        const text = await navigator.clipboard.readText();
        if (text) sendBrowserInput({ type: "paste", text });
      } catch {
        toast.error("Allow clipboard access to paste into the remote browser.");
      }
    };

    const forward = (type: "keydown" | "keyup") => (event: KeyboardEvent) => {
      if (!surface.contains(document.activeElement)) {
        releaseHeld();
        return;
      }

      if (!NATIVE_CHROME_UI && isToggleBookmarksCombo(event)) {
        event.preventDefault();
        return;
      }

      event.stopPropagation();
      if (SWALLOWED.has(event.key) || event.ctrlKey || event.metaKey)
        event.preventDefault();

      if (type === "keydown" && isPasteCombo(event)) {
        void paste();
        return;
      }

      const key = remoteKey(event.key);
      if (MODIFIERS.has(key)) {
        if (type === "keydown") held.add(key);
        else held.delete(key);
      }

      sendBrowserInput({ type, key });
    };

    const onKeyDown = forward("keydown");
    const onKeyUp = forward("keyup");

    window.addEventListener("keydown", onKeyDown, KEY_LISTENER_OPTIONS);
    window.addEventListener("keyup", onKeyUp, KEY_LISTENER_OPTIONS);
    window.addEventListener("blur", releaseHeld);

    return () => {
      window.removeEventListener("keydown", onKeyDown, KEY_LISTENER_OPTIONS);
      window.removeEventListener("keyup", onKeyUp, KEY_LISTENER_OPTIONS);
      window.removeEventListener("blur", releaseHeld);
      releaseHeld();
      setKeyboardCaptured(false);
    };
  }, [setKeyboardCaptured]);

  const coordsFrom = (
    event: MouseEvent<HTMLVideoElement> | WheelEvent<HTMLVideoElement>,
  ) =>
    getRemoteCoords(
      event.currentTarget,
      event.clientX,
      event.clientY,
      getRemoteScreen(),
    );

  const handleMouseMove = (event: MouseEvent<HTMLVideoElement>) => {
    const { x, y, inside } = coordsFrom(event);
    if (inside) sendBrowserInput({ type: "mousemove", x, y });
  };

  const handleMouseButton =
    (type: "mousedown" | "mouseup") =>
    (event: MouseEvent<HTMLVideoElement>) => {
      const { x, y, inside } = coordsFrom(event);
      if (!inside) return;
      surfaceRef.current?.focus();
      sendBrowserInput({
        type,
        x,
        y,
        button: mouseButton(event.button),
        clickCount: event.detail || 1,
      });
    };

  const handleWheel = (event: WheelEvent<HTMLVideoElement>) => {
    const { x, y, inside } = coordsFrom(event);
    if (inside)
      sendBrowserInput({
        type: "wheel",
        x,
        y,
        deltaX: event.deltaX,
        deltaY: event.deltaY,
      });
  };

  return (
    <div
      ref={surfaceRef}
      tabIndex={-1}
      className="size-full outline-none"
      aria-label="Remote browser screen"
    >
      <video
        ref={videoRef}
        autoPlay
        playsInline
        style={{ cursor }}
        onMouseMove={handleMouseMove}
        onMouseDown={handleMouseButton("mousedown")}
        onMouseUp={handleMouseButton("mouseup")}
        onWheel={handleWheel}
        onContextMenu={(event) => event.preventDefault()}
        className="size-full bg-black object-contain"
      />
    </div>
  );
}
