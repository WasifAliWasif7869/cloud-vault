import type { BrowserMode } from "@/stores/use-browser-store";
import { Globe, VenetianMask, type LucideIcon } from "lucide-react";

interface BrowserModeConfig {
  mode: BrowserMode;
  title: string;
  tagline: string;
  icon: LucideIcon;
  points: string[];
}

export const BROWSER_MODES: BrowserModeConfig[] = [
  {
    mode: "persistent",
    title: "Persistent",
    tagline: "Keeps your tabs and history between sessions.",
    icon: Globe,
    points: [
      "Tabs are restored next time you open the browser",
      "Cookies and site data are kept",
      "Best for accounts you sign in to often",
    ],
  },
  {
    mode: "anonymous",
    title: "Anonymous",
    tagline: "Nothing is kept once you close the window.",
    icon: VenetianMask,
    points: [
      "Tabs and history are discarded on close",
      "Cookies and site data never touch disk",
      "Best for one-off browsing you don't want remembered",
    ],
  },
];

export const isAnonymous = (mode: BrowserMode | null) => mode === "anonymous";

/**
 * Accepts what a user would actually type — "example.com", "example.com/path"
 * or a full URL — and returns a normalized absolute URL, or null when the input
 * cannot be read as an address.
 */
export const normalizeUrl = (input: string) => {
  const trimmed = input.trim();
  if (!trimmed) return null;
  const candidate = /^[a-z][a-z0-9+.-]*:\/\//i.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;
  try {
    const url = new URL(candidate);
    if (!url.hostname.includes(".")) return null;
    return url.toString();
  } catch {
    return null;
  }
};

export const displayUrl = (url: string) =>
  url.replace(/^https:\/\//, "").replace(/\/$/, "");

export interface RemoteScreen {
  width: number;
  height: number;
}

/** Fallback only: the worker reports its real geometry when a session starts. */
export const REMOTE_VIEWPORT: RemoteScreen = { width: 1920, height: 1080 };

/**
 * Maps a pointer position on the rendered video onto the remote screen,
 * accounting for the letterboxing `object-fit: contain` adds.
 */
export const getRemoteCoords = (
  video: HTMLVideoElement,
  clientX: number,
  clientY: number,
  screen: RemoteScreen = REMOTE_VIEWPORT,
) => {
  const rect = video.getBoundingClientRect();
  const videoRatio = screen.width / screen.height;
  const elementRatio = rect.width / rect.height;

  let renderWidth = rect.width;
  let renderHeight = rect.height;
  let offsetX = 0;
  let offsetY = 0;

  if (elementRatio > videoRatio) {
    renderWidth = rect.height * videoRatio;
    offsetX = (rect.width - renderWidth) / 2;
  } else {
    renderHeight = rect.width / videoRatio;
    offsetY = (rect.height - renderHeight) / 2;
  }

  const x = Math.round(
    ((clientX - rect.left - offsetX) * screen.width) / renderWidth,
  );
  const y = Math.round(
    ((clientY - rect.top - offsetY) * screen.height) / renderHeight,
  );

  return {
    x,
    y,
    inside: x >= 0 && x <= screen.width && y >= 0 && y <= screen.height,
  };
};
