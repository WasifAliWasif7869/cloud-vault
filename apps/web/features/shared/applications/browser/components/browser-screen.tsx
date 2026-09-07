"use client";

import { useBrowserStore } from "@/stores/use-browser-store";
import { useEffect, useRef, type MouseEvent, type WheelEvent } from "react";
import { getRemoteCoords } from "../lib/browser";
import { getRemoteScreen, sendBrowserInput } from "../lib/rbi-session";

const KEY_LISTENER_OPTIONS: AddEventListenerOptions = { passive: false };

/** Keys the local browser would otherwise steal from the remote page. */
const SWALLOWED = new Set(["Tab", "F5", "F11", " "]);

const mouseButton = (button: number) => {
  if (button === 2) return "right" as const;
  if (button === 1) return "middle" as const;
  return "left" as const;
};

export default function BrowserScreen({ stream }: { stream: MediaStream }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const surfaceRef = useRef<HTMLDivElement>(null);
  const cursor = useBrowserStore((state) => state.cursor);

  useEffect(() => {
    const video = videoRef.current;
    if (video && video.srcObject !== stream) video.srcObject = stream;
  }, [stream]);

  // Keys only travel to the remote browser while the screen itself is focused,
  // so typing in the address bar or another app window stays local.
  useEffect(() => {
    const surface = surfaceRef.current;
    if (!surface) return;

    const forward = (type: "keydown" | "keyup") => (event: KeyboardEvent) => {
      if (!surface.contains(document.activeElement)) return;
      if (SWALLOWED.has(event.key) || event.ctrlKey || event.metaKey)
        event.preventDefault();
      sendBrowserInput({ type, key: event.key });
    };

    const onKeyDown = forward("keydown");
    const onKeyUp = forward("keyup");

    window.addEventListener("keydown", onKeyDown, KEY_LISTENER_OPTIONS);
    window.addEventListener("keyup", onKeyUp, KEY_LISTENER_OPTIONS);

    return () => {
      window.removeEventListener("keydown", onKeyDown, KEY_LISTENER_OPTIONS);
      window.removeEventListener("keyup", onKeyUp, KEY_LISTENER_OPTIONS);
    };
  }, []);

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
        // The remote pointer is not drawn into the stream; the local one is
        // painted here instead, so it never lags behind the mouse.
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
