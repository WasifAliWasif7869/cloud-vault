"use client";

import { useGetProfile } from "@/hooks/use-get-profile";
import { useWindowsHydrated } from "@/hooks/use-windows-hydrated";
import { useEffect, useEffectEvent } from "react";
import { useProductTour } from "./hooks/use-product-tour";
import { TOUR_START_DELAY_MS } from "./lib/tour-steps";

export default function ProductTour() {
  const hydrated = useWindowsHydrated();
  const { data } = useGetProfile();
  const { start } = useProductTour();
  const shouldStart = hydrated && Boolean(data) && !data?.user.tourCompletedAt;

  const onReady = useEffectEvent(() => start());

  useEffect(() => {
    if (!shouldStart) return;
    const id = setTimeout(() => onReady(), TOUR_START_DELAY_MS);
    return () => clearTimeout(id);
  }, [shouldStart]);

  return null;
}
