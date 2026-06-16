export const SESSION_ID_COOKIE_KEY = "sid";

export const MAX_SIMPLE_FILES_SIZE = 5 * 1024 * 1024;

/** Chunk size for hashing and multipart upload. Shared by the hash worker so the
 * part count the backend is told matches the chunks we actually produce. */
export const UPLOAD_CHUNK_SIZE = 10 * 1024 * 1024; // 10MB

export const EMAIL_OTP_LENGTH = 6;
export const EMAIL_OTP_RESEND_SECONDS = 2 * 60;
export const EMAIL_OTP_EXPIRY_MINUTES = 5;

export const FLOATING_WINDOW_MIN_WIDTH = 300;
export const FLOATING_WINDOW_MIN_HEIGHT = 250;

/** A window surface fill: a solid `#hex` color or a CSS gradient string. */
export type WindowFill =
  | `#${string}`
  | `linear-gradient(${string})`
  | `radial-gradient(${string})`
  | `conic-gradient(${string})`;

/** A header/background fill pair for a floating window. */
export interface WindowColorPair {
  header: WindowFill;
  background: WindowFill;
}

/**
 * Named header/background fill pairs for floating windows. Each is a subtle dark
 * gradient tuned for the dark theme. Pass a preset name (or a custom
 * `{ header, background }` pair — solid hex or gradient) via a window's
 * `meta.color`, or omit it to get a random pick.
 */
export const WINDOW_COLOR_PRESETS = {
  indigo: {
    header: "linear-gradient(135deg, #2C2A52 0%, #1C1A36 100%)",
    background: "linear-gradient(135deg, #1A1832 0%, #0B0A14 70%)",
  },
  violet: {
    header: "linear-gradient(135deg, #36234F 0%, #211633 100%)",
    background: "linear-gradient(135deg, #221634 0%, #0C0913 70%)",
  },
  blue: {
    header: "linear-gradient(135deg, #1E3055 0%, #14203A 100%)",
    background: "linear-gradient(135deg, #142339 0%, #090E18 70%)",
  },
  teal: {
    header: "linear-gradient(135deg, #173F40 0%, #102A2B 100%)",
    background: "linear-gradient(135deg, #0F2A2B 0%, #08110F 70%)",
  },
  emerald: {
    header: "linear-gradient(135deg, #1A3A2C 0%, #112619 100%)",
    background: "linear-gradient(135deg, #122A1E 0%, #080F0B 70%)",
  },
  rose: {
    header: "linear-gradient(135deg, #4A2230 0%, #301620 100%)",
    background: "linear-gradient(135deg, #2E1620 0%, #120A0D 70%)",
  },
  amber: {
    header: "linear-gradient(135deg, #44331A 0%, #2C2110 100%)",
    background: "linear-gradient(135deg, #2C2110 0%, #120D07 70%)",
  },
  slate: {
    header: "linear-gradient(135deg, #2A313D 0%, #1B2029 100%)",
    background: "linear-gradient(135deg, #1A1F28 0%, #0A0D11 70%)",
  },
} satisfies Record<string, WindowColorPair>;

/** A preset name from {@link WINDOW_COLOR_PRESETS}. */
export type WindowColorName = keyof typeof WINDOW_COLOR_PRESETS;

/** A window color: a named preset, or a custom `{ header, background }` pair. */
export type WindowColor = WindowColorName | WindowColorPair;

export const getRandomWindowColor = (): WindowColorName => {
  const names = Object.keys(WINDOW_COLOR_PRESETS) as WindowColorName[];
  return names[Math.floor(Math.random() * names.length)];
};

/** Resolve a {@link WindowColor} (name or custom pair) to a concrete pair. */
export const resolveWindowColor = (color: WindowColor): WindowColorPair =>
  typeof color === "string" ? WINDOW_COLOR_PRESETS[color] : color;
