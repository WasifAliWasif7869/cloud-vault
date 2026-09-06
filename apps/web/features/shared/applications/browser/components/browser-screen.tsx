"use client";

import { useEffect, useRef, type MouseEvent, type WheelEvent } from "react";
import { getRemoteCoords } from "../lib/browser";
import { sendBrowserInput } from "../lib/rbi-session";

const KEY_LISTENER_OPTIONS: AddEventListenerOptions = { passive: false };

const mouseButton = (button: number) => {
  if (button === 2) return "right" as const;
  if (button === 1) return "middle" as const;
  return "left" as const;
};

export default function BrowserScreen({ stream }: { stream: MediaStream }) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (video && video.srcObject !== stream) video.srcObject = stream;
  }, [stream]);

  useEffect(() => {
    const isTypingLocally = () => {
      const element = document.activeElement;
      return (
        element instanceof HTMLInputElement ||
        element instanceof HTMLTextAreaElement
      );
    };

    const forwardKey = (down: boolean) => (event: KeyboardEvent) => {
      if (isTypingLocally()) return;
      event.preventDefault();
      sendBrowserInput({ type: "keyEvent", down, key: event.key });
    };

    const onKeyDown = forwardKey(true);
    const onKeyUp = forwardKey(false);

    window.addEventListener("keydown", onKeyDown, KEY_LISTENER_OPTIONS);
    window.addEventListener("keyup", onKeyUp, KEY_LISTENER_OPTIONS);

    return () => {
      window.removeEventListener("keydown", onKeyDown, KEY_LISTENER_OPTIONS);
      window.removeEventListener("keyup", onKeyUp, KEY_LISTENER_OPTIONS);
    };
  }, []);

  const handleMouseMove = (event: MouseEvent<HTMLVideoElement>) => {
    const { x, y, inside } = getRemoteCoords(
      event.currentTarget,
      event.clientX,
      event.clientY,
    );
    if (inside) sendBrowserInput({ type: "mouseMove", x, y });
  };

  const handleMouseButton =
    (down: boolean) => (event: MouseEvent<HTMLVideoElement>) => {
      const { x, y, inside } = getRemoteCoords(
        event.currentTarget,
        event.clientX,
        event.clientY,
      );
      if (inside)
        sendBrowserInput({
          type: "mouseClick",
          down,
          button: mouseButton(event.button),
          x,
          y,
        });
    };

  const handleWheel = (event: WheelEvent<HTMLVideoElement>) => {
    const { x, y, inside } = getRemoteCoords(
      event.currentTarget,
      event.clientX,
      event.clientY,
    );
    if (inside)
      sendBrowserInput({
        type: "mouseWheel",
        x,
        y,
        deltaX: event.deltaX,
        deltaY: event.deltaY,
      });
  };

  return (
    <video
      ref={videoRef}
      autoPlay
      playsInline
      onMouseMove={handleMouseMove}
      onMouseDown={handleMouseButton(true)}
      onMouseUp={handleMouseButton(false)}
      onWheel={handleWheel}
      onContextMenu={(event) => event.preventDefault()}
      className="size-full cursor-crosshair bg-black object-contain"
    />
  );
}
