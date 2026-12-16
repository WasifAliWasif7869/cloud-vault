"use client";

import { useGetProfile } from "@/hooks/use-get-profile";
import { useBrowserStore } from "@/stores/use-browser-store";
import { useEffect } from "react";
import BrowserShell from "./components/browser-shell";
import BrowserUpsell from "./components/browser-upsell";
import ModePicker from "./components/mode-picker";
import { disconnectBrowser } from "./lib/rbi-session";

export default function Browser() {
  const mode = useBrowserStore((state) => state.mode);
  const endSession = useBrowserStore((state) => state.endSession);
  const { data } = useGetProfile();

  // Closing the window unmounts this app, which is what ends the session:
  // a persistent one hands its tabs over for next time, an anonymous one
  // drops everything. Minimizing only hides the window, so it stays alive.
  useEffect(() => {
    return () => {
      disconnectBrowser();
      endSession();
    };
  }, [endSession]);

  if (data?.user.limits.browser === false) return <BrowserUpsell />;

  return mode ? <BrowserShell /> : <ModePicker />;
}
