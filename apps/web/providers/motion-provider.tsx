"use client";

import { MotionConfig } from "motion/react";
import { useEffect } from "react";
import { assertMotionTokensInSync } from "@/lib/motion";

/**
 * `reducedMotion="user"` makes every `motion` component skip transform and
 * layout animation while still running opacity and colour — so under the OS
 * setting windows crossfade instead of flying, with no per-component guards.
 *
 * The CSS half of the same contract lives in the `prefers-reduced-motion` block
 * in app/globals.css, which zeroes the `--duration-*` tokens.
 */
export default function MotionProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  useEffect(assertMotionTokensInSync, []);

  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
