import type { PublicSettings } from "@cloudvault/settings";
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

export const NATIVE_CHROME_UI = true;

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

const SEARCH_URL = "https://duckduckgo.com/?q=";

/**
 * What the address bar does with a submission: an address is opened as typed,
 * anything else becomes a search. Null only when there was nothing to act on.
 */
export const toNavigableUrl = (input: string) => {
  const address = normalizeUrl(input);
  if (address) return address;
  const query = input.trim();
  return query ? `${SEARCH_URL}${encodeURIComponent(query)}` : null;
};

export const hostnameOf = (url: string) => {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
};

const SHORTCUT_TONES = [
  "bg-chart-1/15 text-chart-1",
  "bg-chart-2/15 text-chart-2",
  "bg-chart-3/15 text-chart-3",
  "bg-chart-4/15 text-chart-4",
  "bg-chart-5/15 text-chart-5",
  "bg-chart-6/15 text-chart-6",
  "bg-file-pdf/15 text-file-pdf",
] as const;

/** Stable per-site tint, so a shortcut keeps its colour across renders. */
export const shortcutTone = (url: string) => {
  const host = hostnameOf(url);
  let hash = 0;
  for (let index = 0; index < host.length; index++) {
    hash = (hash * 31 + host.charCodeAt(index)) % SHORTCUT_TONES.length;
  }
  return SHORTCUT_TONES[hash];
};

export const shortcutInitial = (title: string, url: string) =>
  (title.trim()[0] ?? hostnameOf(url)[0] ?? "?").toUpperCase();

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
  const videoRatio =
    video.videoWidth && video.videoHeight
      ? video.videoWidth / video.videoHeight
      : screen.width / screen.height;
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

export const TOGGLE_BOOKMARKS_HOTKEY = "Mod+Shift+B";

export const isToggleBookmarksCombo = (event: KeyboardEvent) =>
  (event.metaKey || event.ctrlKey) &&
  event.shiftKey &&
  !event.altKey &&
  event.key.toLowerCase() === "b";

export const getBrowserPlanNames = (settings?: PublicSettings) => {
  const names = (settings?.plans ?? [])
    .filter((plan) => plan.enabled && plan.limits.browser)
    .map((plan) => plan.name);
  return names.length > 1
    ? `${names.slice(0, -1).join(", ")} or ${names.at(-1)}`
    : names[0];
};
