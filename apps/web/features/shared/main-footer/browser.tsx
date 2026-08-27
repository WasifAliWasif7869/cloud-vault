"use client";

import BrowserAppIcon from "@/components/icons/browser-app-icon";
import { Button } from "@/components/ui/button";
import { useWindowsStore } from "@/stores/use-windows-store";
import dynamic from "next/dynamic";

const BrowserApp = dynamic(() => import("../applications/browser"), {
  ssr: false,
});

export default function BrowserTrigger() {
  const openWindow = useWindowsStore((state) => state.openWindow);
  const windows = useWindowsStore((state) => state.windows);
  const isAlreadyOpen = windows.some((w) => w.id === "browser");

  return (
    <Button
      variant="ghost"
      className="p-0"
      aria-label="Open browser"
      onClick={() => {
        if (isAlreadyOpen) return;
        openWindow({
          id: "browser",
          meta: {
            icon: <BrowserAppIcon className="size-7" />,
            title: "Browser",
            color: "blue",
          },
          render: <BrowserApp />,
        });
      }}
    >
      <BrowserAppIcon className="size-10" />
    </Button>
  );
}
