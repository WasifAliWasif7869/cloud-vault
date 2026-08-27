"use client";

import { Button } from "@/components/ui/button";
import { useBrowserStore } from "@/stores/use-browser-store";
import { VenetianMask } from "lucide-react";
import { isAnonymous } from "../lib/browser";

export default function SessionBar() {
  const mode = useBrowserStore((state) => state.mode);
  const endSession = useBrowserStore((state) => state.endSession);

  if (!isAnonymous(mode)) return null;

  return (
    <div className="flex shrink-0 items-center gap-2 border-b border-warning/20 bg-warning-muted px-3 py-1.5">
      <VenetianMask className="size-3.5 shrink-0 text-warning" />
      <p className="min-w-0 flex-1 truncate text-xs text-warning">
        Anonymous session — nothing is saved when this window closes.
      </p>
      <Button
        size="sm"
        variant="ghost"
        className="h-6 shrink-0 text-xs"
        onClick={endSession}
      >
        End session
      </Button>
    </div>
  );
}
