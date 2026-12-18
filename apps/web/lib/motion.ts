import type { Transition, Variants } from "motion/react";

export const DURATION = {
  instant: 0.07,
  fast: 0.12,
  normal: 0.2,
  slow: 0.25,
  slower: 0.4,
} as const;

export const EASE = {
  outQuad: [0.25, 0.46, 0.45, 0.94],
  outCubic: [0.215, 0.61, 0.355, 1],
  inOutQuad: [0.455, 0.03, 0.515, 0.955],
  emphasized: [0.05, 0.7, 0.1, 1],
  exit: [0.3, 0, 0.8, 0.15],
} as const satisfies Record<string, [number, number, number, number]>;

export const SPRING = {
  window: { type: "spring", stiffness: 340, damping: 32, mass: 0.9 },
  snappy: { type: "spring", stiffness: 520, damping: 38, mass: 0.7 },
  layout: { type: "spring", stiffness: 220, damping: 30, mass: 1 },
} as const satisfies Record<string, Transition>;

export const TWEEN = {
  hover: { duration: DURATION.fast, ease: EASE.outQuad },
  enter: { duration: DURATION.normal, ease: EASE.emphasized },
  exit: { duration: DURATION.fast, ease: EASE.exit },
  page: { duration: DURATION.slow, ease: EASE.outCubic },
} as const satisfies Record<string, Transition>;

export const INSTANT: Transition = { duration: 0 };

export const FADE_RISE: Variants = {
  initial: { opacity: 0, y: 6 },
  animate: { opacity: 1, y: 0, transition: TWEEN.enter },
  exit: { opacity: 0, y: 4, transition: TWEEN.exit },
};

export const WINDOW_VARIANTS: Variants = {
  initial: { opacity: 0, scale: 0.92 },
  animate: {
    opacity: 1,
    scale: 1,
    visibility: "visible",
    transition: SPRING.window,
  },
  exit: { opacity: 0, scale: 0.94, transition: TWEEN.exit },
  minimized: {
    opacity: 0,
    scale: 0.5,
    transition: TWEEN.exit,
    transitionEnd: { visibility: "hidden" },
  },
};

export function assertMotionTokensInSync() {
  if (
    process.env.NODE_ENV === "production" ||
    typeof document === "undefined"
  ) {
    return;
  }
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const styles = getComputedStyle(document.documentElement);
  for (const [name, seconds] of Object.entries(DURATION)) {
    const declared = parseFloat(styles.getPropertyValue(`--duration-${name}`));
    if (!declared || Math.abs(declared - seconds * 1000) <= 1) continue;
    console.warn(
      `[motion] token drift: --duration-${name} is ${declared}ms in CSS but DURATION.${name} is ${seconds * 1000}ms in lib/motion.ts`,
    );
  }
}
