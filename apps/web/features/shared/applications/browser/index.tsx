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

  useEffect(() => {
    return () => {
      disconnectBrowser();
      endSession();
    };
  }, [endSession]);

  if (data?.user.limits.browser === false) return <BrowserUpsell />;

  return mode ? <BrowserShell /> : <ModePicker />;
}
