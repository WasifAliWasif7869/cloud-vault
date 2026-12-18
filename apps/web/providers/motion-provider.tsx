"use client";

import { MotionConfig } from "motion/react";
import { useEffect } from "react";
import { assertMotionTokensInSync } from "@/lib/motion";

export default function MotionProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  useEffect(assertMotionTokensInSync, []);

  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
