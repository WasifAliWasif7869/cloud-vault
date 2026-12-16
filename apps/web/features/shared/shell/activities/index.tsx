"use client";

import { TWEEN } from "@/lib/motion";
import { useActivitiesOverlay } from "@/stores/use-activities-overlay";
import { useWindowsStore } from "@/stores/use-windows-store";
import { useHotkey } from "@tanstack/react-hotkeys";
import { AnimatePresence, motion } from "motion/react";
import { useShellApps } from "../hooks/use-shell-apps";
import AppGridItem from "./app-grid-item";
import RunningWindowCard from "./running-window-card";

export default function ActivitiesOverlay() {
  const open = useActivitiesOverlay((state) => state.open);
  const close = useActivitiesOverlay((state) => state.close);
  const mounted = useWindowsStore((state) => state.mounted);
  const apps = useShellApps();

  useHotkey("Escape", close, { enabled: open });

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={TWEEN.enter}
          onClick={close}
          className="bg-overview-scrim absolute inset-0 z-40 flex flex-col items-center justify-center gap-10 p-10"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex max-w-4xl flex-col items-center gap-10"
          >
            {mounted.length > 0 && (
              <div className="flex flex-wrap justify-center gap-4">
                {mounted.map((id) => (
                  <RunningWindowCard key={id} id={id} />
                ))}
              </div>
            )}
            <div className="flex flex-wrap justify-center gap-4">
              {apps.map((app) => (
                <AppGridItem key={app.id} app={app} />
              ))}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
