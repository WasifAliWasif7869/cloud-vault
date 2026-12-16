"use client";

import EmptyState from "@/components/shared/empty-state";
import { Button } from "@cloudvault/ui/components/button";
import { PlugZap, RotateCw } from "lucide-react";
import { connectBrowser } from "../lib/rbi-session";

export default function NativeDisconnectedState() {
  return (
    <div className="flex h-full flex-col items-center justify-center px-6">
      <EmptyState
        icon={<PlugZap />}
        title="The browser isn't running"
        description="Start a session to open Chrome in an isolated container."
      >
        <Button
          size="sm"
          variant="secondary"
          className="mt-2"
          onClick={() => void connectBrowser()}
        >
          <RotateCw />
          Start browser
        </Button>
      </EmptyState>
    </div>
  );
}
