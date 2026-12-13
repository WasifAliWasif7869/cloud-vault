import type { PlayableDocument } from "../../../types/documents";

export const audioSource = (document: PlayableDocument) => ({
  src: document.fileUri!,
  type: "audio/mpeg" as const,
});

export const AUDIO_PLAYER_THEME = {
  "--audio-brand": "var(--primary)",
  "--audio-bg": "var(--surface-2)",
  "--audio-border": "1px solid var(--border)",
  "--audio-border-radius": "0.75rem",
  "--audio-font-family": "inherit",
  "--audio-focus-ring-color": "var(--ring)",
  "--audio-filter": "none",
} satisfies Record<`--${string}`, string>;

export const EQUALIZER_BAR_DELAYS = [-900, -300, -650, -100, -800, -450, -200];
