"use client";

import { useEffect, useState } from "react";

const PALETTE = [
  "bg-orb-blue/15",
  "bg-orb-indigo/15",
  "bg-orb-purple/10",
  "bg-orb-cyan/10",
  "bg-orb-violet/15",
  "bg-orb-sky/10",
];

const SMALL_ORB_COUNT = 3;

const FADE_MS = 2500;

type Orb = {
  id: number;
  top: number; // %
  left: number; // %
  size: number; // rem
  blur: number; // px
  color: string;
  drift: number; // seconds for the gentle continuous float
  dx: number; // % horizontal drift target
  dy: number; // % vertical drift target
  visible: boolean;
};

const rand = (min: number, max: number) => min + Math.random() * (max - min);
const pick = <T,>(items: T[]) =>
  items[Math.floor(Math.random() * items.length)];

const makeSmallOrb = (id: number): Orb => ({
  id,
  top: rand(0, 85),
  left: rand(0, 85),
  size: rand(12, 24),
  blur: rand(90, 130),
  color: pick(PALETTE),
  drift: rand(10, 20),
  dx: rand(-10, 10),
  dy: rand(-10, 10),
  visible: false,
});

export default function BackgroundOrbs() {
  const [orbs, setOrbs] = useState<Orb[]>(() =>
    Array.from({ length: SMALL_ORB_COUNT }, (_, i) => makeSmallOrb(i)),
  );

  // Drives the random appear → move → fade-out → respawn-elsewhere lifecycle
  // for the small orbs. A genuine timer-based animation with real cleanup.
  useEffect(() => {
    const timers = new Set<ReturnType<typeof setTimeout>>();
    const later = (fn: () => void, ms: number) => {
      const t = setTimeout(() => {
        timers.delete(t);
        fn();
      }, ms);
      timers.add(t);
    };

    const update = (id: number, next: (o: Orb) => Orb) =>
      setOrbs((prev) => prev.map((o) => (o.id === id ? next(o) : o)));

    const cycle = (id: number) => {
      update(id, (o) => ({ ...o, visible: true })); // appear
      later(
        () => {
          update(id, (o) => ({ ...o, visible: false })); // gone
          later(() => {
            update(id, () => makeSmallOrb(id)); // respawn at a new random spot
            later(() => cycle(id), rand(400, 3000));
          }, FADE_MS);
        },
        rand(4000, 9000),
      );
    };

    orbs.forEach((o) => later(() => cycle(o.id), rand(0, 3500)));

    return () => {
      timers.forEach(clearTimeout);
      timers.clear();
    };
    // Lifecycle is self-contained; orbs is only read for the initial ids.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
    >
      {/* Persistent large orb — always present, gently drifting */}
      <div
        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 motion-safe:animate-[orb-drift_var(--drift)_ease-in-out_infinite]"
        style={
          {
            "--drift": "26s",
            "--dx": "5%",
            "--dy": "-4%",
          } as React.CSSProperties
        }
      >
        <div className="size-160 rounded-full bg-orb-blue/15 blur-[130px]" />
      </div>

      {/* Transient small orbs — appear, move, and fade away */}
      {orbs.map((orb) => (
        <div
          key={orb.id}
          className="absolute motion-safe:animate-[orb-drift_var(--drift)_ease-in-out_infinite]"
          style={
            {
              top: `${orb.top}%`,
              left: `${orb.left}%`,
              "--drift": `${orb.drift}s`,
              "--dx": `${orb.dx}%`,
              "--dy": `${orb.dy}%`,
            } as React.CSSProperties
          }
        >
          <div
            data-visible={orb.visible || undefined}
            className={`scale-50 rounded-full opacity-0 transition-[opacity,transform] duration-[2500ms] ease-in-out data-visible:scale-100 data-visible:opacity-100 ${orb.color}`}
            style={{
              width: `${orb.size}rem`,
              height: `${orb.size}rem`,
              filter: `blur(${orb.blur}px)`,
            }}
          />
        </div>
      ))}
    </div>
  );
}
