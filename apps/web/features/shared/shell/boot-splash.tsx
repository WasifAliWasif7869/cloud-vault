"use client";

import Logo from "@/components/icons/logo";
import Wallpaper from "@/components/shared/wallpaper";
import { useGetProfile } from "@/hooks/use-get-profile";
import { useWindowsHydrated } from "@/hooks/use-windows-hydrated";
import { TWEEN } from "@/lib/motion";
import axios from "axios";
import { AnimatePresence, motion } from "motion/react";

const DOTS = [0, 1, 2, 3, 4];

export default function BootSplash() {
  const hydrated = useWindowsHydrated();
  const { isPending, fetchStatus, failureReason } = useGetProfile();
  const unreachable =
    fetchStatus === "paused" ||
    (axios.isAxiosError(failureReason) && !failureReason.response);
  const booting = !hydrated || (isPending && !unreachable);

  return (
    <AnimatePresence>
      {booting && (
        <motion.div
          exit={{ opacity: 0 }}
          transition={TWEEN.page}
          role="status"
          aria-label="Loading CloudVault"
          className="fixed inset-0 z-100 flex flex-col items-center justify-center gap-10 overflow-hidden bg-surface-0"
        >
          <Wallpaper />
          <div
            aria-hidden
            className="absolute inset-0 bg-radial-[ellipse_at_50%_45%] from-transparent from-30% to-surface-0/80"
          />
          <div
            aria-hidden
            className="absolute top-[45%] left-1/2 size-72 -translate-1/2 rounded-full bg-primary/20 blur-3xl"
          />
          <div className="relative flex flex-col items-center gap-4">
            <Logo className="size-20 drop-shadow-2xl" />
            <span className="text-lg font-medium tracking-wide text-foreground-strong">
              CloudVault
            </span>
          </div>
          <div className="relative flex gap-2">
            {DOTS.map((dot) => (
              <motion.span
                key={dot}
                initial={{ opacity: 0.25 }}
                animate={{ opacity: [0.25, 1, 0.25] }}
                transition={{
                  duration: 1.2,
                  repeat: Infinity,
                  delay: dot * 0.15,
                  ease: "easeInOut",
                }}
                className="size-2 rounded-full bg-primary"
              />
            ))}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
