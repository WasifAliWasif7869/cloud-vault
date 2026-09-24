"use client";

import { Button } from "@/components/ui/button";
import { useBrowserStore } from "@/stores/use-browser-store";
import { ShieldCheck, VenetianMask } from "lucide-react";
import { isAnonymous } from "../lib/browser";
import { disconnectBrowser } from "../lib/rbi-session";

export default function SessionBar() {
  const mode = useBrowserStore((state) => state.mode);
  const connection = useBrowserStore((state) => state.connection);
  const endSession = useBrowserStore((state) => state.endSession);

  const anonymous = isAnonymous(mode);
  const provisioned = connection !== "idle";

  if (!anonymous && !provisioned) return null;

  const handleEnd = () => {
    disconnectBrowser();
    endSession();
  };

  return (
    <div
      data-anonymous={anonymous || undefined}
      className="group/session flex shrink-0 items-center gap-2 border-b border-border bg-muted px-3 py-1.5 data-anonymous:border-warning/20 data-anonymous:bg-warning-muted"
    >
      {anonymous ? (
        <VenetianMask className="size-3.5 shrink-0 text-warning-text" />
      ) : (
        <ShieldCheck className="size-3.5 shrink-0 text-muted-foreground" />
      )}
      <p className="min-w-0 flex-1 truncate text-xs text-muted-foreground group-data-anonymous/session:text-warning-text">
        {anonymous
          ? "Anonymous session — nothing is saved when this window closes."
          : "Persistent session running — your cookies and logins are kept."}
      </p>
      <Button
        size="sm"
        variant="ghost"
        className="h-6 shrink-0 text-xs"
        onClick={handleEnd}
      >
        End session
      </Button>
    </div>
  );
}
