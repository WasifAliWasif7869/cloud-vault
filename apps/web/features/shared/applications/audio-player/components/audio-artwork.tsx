"use client";

import { useMediaState } from "@vidstack/react";
import { Music2Icon } from "lucide-react";
import { EQUALIZER_BAR_DELAYS } from "../lib/audio-player";

export default function AudioArtwork() {
  const playing = useMediaState("playing");

  return (
    <div
      data-playing={playing || undefined}
      className="relative grid size-44 shrink-0 place-items-center overflow-hidden rounded-3xl bg-linear-to-br from-file-audio via-brand-aubergine-mid to-brand-aubergine shadow-xl ring-1 ring-border"
    >
      <Music2Icon
        aria-hidden
        className="size-16 -translate-y-3 text-foreground-strong opacity-90 transition-transform duration-(--duration-slow) ease-out-quad in-data-playing:scale-110"
      />
      <div
        aria-hidden
        className="absolute inset-x-0 bottom-6 flex h-8 items-end justify-center gap-1"
      >
        {EQUALIZER_BAR_DELAYS.map((delay) => (
          <span
            key={delay}
            className="h-full w-1.5 origin-bottom animate-equalizer rounded-full bg-foreground-strong opacity-75 [animation-play-state:paused] in-data-playing:[animation-play-state:running] motion-reduce:animate-none motion-reduce:scale-y-50"
            style={{ animationDelay: `${delay}ms` }}
          />
        ))}
      </div>
    </div>
  );
}
