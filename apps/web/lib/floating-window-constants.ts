export const FLOATING_WINDOW_MIN_WIDTH = 420;
export const FLOATING_WINDOW_MIN_HEIGHT = 320;
export const FLOATING_WINDOW_DEFAULT_WIDTH = 880;
export const FLOATING_WINDOW_DEFAULT_HEIGHT = 560;

// GNOME windows share one neutral chrome — apps distinguish themselves with
// a small accent (headerbar icon tint, focus ring), not a tinted window body.
const WINDOW_ACCENT_PRESETS = {
  indigo: "#7d81f0",
  violet: "#c185f0",
  blue: "#62a0ea",
  teal: "#33c4b6",
  emerald: "#57e389",
  rose: "#f66151",
  amber: "#f8e45c",
  slate: "#9a9996",
} as const;

export type WindowColorName = keyof typeof WINDOW_ACCENT_PRESETS;
export type WindowColor = WindowColorName;

export const getRandomWindowColor = (): WindowColorName => {
  const names = Object.keys(WINDOW_ACCENT_PRESETS) as WindowColorName[];
  return names[Math.floor(Math.random() * names.length)];
};

export const resolveWindowAccent = (color: WindowColor): string =>
  WINDOW_ACCENT_PRESETS[color];
