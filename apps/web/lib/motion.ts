import type { Transition, Variants } from "motion/react";

/**
 * Motion scale, mirroring the `--duration-*` and `--ease-*` tokens in
 * app/globals.css. CSS owns the canonical values; this module restates them in
 * seconds for `motion`, which cannot read CSS custom properties cheaply at
 * animation time. `assertMotionTokensInSync` below guards the drift.
 *
 * Grounded in GNOME: WINDOW_ANIMATION_TIME is 250ms, most Clutter transitions
 * are 200ms, and the standard curve is EASE_OUT_QUAD. Nothing goes over 400ms.
 */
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
  /** Window open / restore / maximize. Settles without visible overshoot. */
  window: { type: "spring", stiffness: 340, damping: 32, mass: 0.9 },
  /** Dock icons, pips, small controls. */
  snappy: { type: "spring", stiffness: 520, damping: 38, mass: 0.7 },
  /** Layout/FLIP reflows — softer, because many elements move at once. */
  layout: { type: "spring", stiffness: 220, damping: 30, mass: 1 },
} as const satisfies Record<string, Transition>;

export const TWEEN = {
  hover: { duration: DURATION.fast, ease: EASE.outQuad },
  enter: { duration: DURATION.normal, ease: EASE.emphasized },
  exit: { duration: DURATION.fast, ease: EASE.exit },
  page: { duration: DURATION.slow, ease: EASE.outCubic },
} as const satisfies Record<string, Transition>;

export const INSTANT: Transition = { duration: 0 };

/** Generic enter/exit for popovers, bars and panels. */
export const FADE_RISE: Variants = {
  initial: { opacity: 0, y: 6 },
  animate: { opacity: 1, y: 0, transition: TWEEN.enter },
  exit: { opacity: 0, y: 4, transition: TWEEN.exit },
};

/** Open / close / minimize choreography for floating windows. */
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

/**
 * Warn in development if the CSS duration tokens and the constants above drift
 * apart. Neither `tsc` nor eslint can see a CSS custom property, so without
 * this the two halves of the motion scale can diverge silently.
 *
 * Skipped under reduced motion, where the CSS tokens are deliberately zeroed.
 */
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
