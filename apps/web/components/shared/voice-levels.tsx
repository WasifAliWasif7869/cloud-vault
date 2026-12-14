"use client";

import {
  DICTATION_BAR_COUNT,
  DICTATION_BAR_STEP_MS,
  rootMeanSquare,
  voiceLevel,
} from "@/lib/dictation";
import { formatClockTime } from "@/lib/format";
import { useEffect, useRef } from "react";

const MIN_BAR_SCALE = 0.12;
const BARS = Array.from({ length: DICTATION_BAR_COUNT }, (_, index) => index);
const RESTING_BAR = { transform: `scaleY(${MIN_BAR_SCALE})` };

export default function VoiceLevels({ analyser }: { analyser: AnalyserNode }) {
  const bars = useRef<(HTMLSpanElement | null)[]>([]);
  const clock = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const samples = new Float32Array(analyser.fftSize);
    const levels = new Array<number>(DICTATION_BAR_COUNT).fill(0);
    const startedAt = performance.now();
    let lastStep = 0;
    let frame = 0;

    const draw = (now: number) => {
      frame = requestAnimationFrame(draw);
      if (now - lastStep < DICTATION_BAR_STEP_MS) return;
      lastStep = now;
      analyser.getFloatTimeDomainData(samples);
      levels.shift();
      levels.push(voiceLevel(rootMeanSquare(samples)));
      levels.forEach((level, index) => {
        const bar = bars.current[index];
        if (bar) {
          bar.style.transform = `scaleY(${MIN_BAR_SCALE + (1 - MIN_BAR_SCALE) * level})`;
        }
      });
      if (clock.current) {
        clock.current.textContent = formatClockTime((now - startedAt) / 1000);
      }
    };

    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [analyser]);

  return (
    <span aria-hidden="true" className="flex items-center gap-2">
      <span className="flex h-5 items-center gap-0.5">
        {BARS.map((index) => (
          <span
            key={index}
            ref={(element) => {
              bars.current[index] = element;
            }}
            style={RESTING_BAR}
            className="h-full w-0.5 rounded-full bg-primary transition-transform duration-75 ease-out motion-reduce:transition-none"
          />
        ))}
      </span>
      <span
        ref={clock}
        className="min-w-8 text-xs text-muted-foreground tabular-nums"
      >
        0:00
      </span>
    </span>
  );
}
