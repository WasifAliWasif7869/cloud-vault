"use client";

import { Button } from "@/components/ui/button";
import { useBrowserStore } from "@/stores/use-browser-store";
import { Loader2, PlugZap, RotateCw } from "lucide-react";
import { displayUrl } from "../lib/browser";
import { openUrl } from "../lib/rbi-session";
import BrowserScreen from "./browser-screen";
import NewTabPage from "./new-tab/new-tab-page";

function DisconnectedState({ url }: { url: string }) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-3 px-6 text-center">
      <div className="grid size-16 place-items-center rounded-2xl bg-white/5">
        <PlugZap className="size-8 text-muted-foreground" />
      </div>
      <div className="space-y-1">
        <p className="text-sm font-semibold text-foreground-strong">
          Couldn&apos;t reach the isolated browser
        </p>
        <p className="max-w-sm text-xs text-muted-foreground">
          <span className="text-foreground">{displayUrl(url)}</span> didn&apos;t
          load because no session could be provisioned.
        </p>
      </div>
      <Button size="sm" variant="secondary" onClick={() => void openUrl(url)}>
        <RotateCw />
        Try again
      </Button>
    </div>
  );
}

function ConnectingState() {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-3 px-6 text-center">
      <div className="grid size-16 place-items-center rounded-2xl bg-white/5">
        <Loader2 className="size-8 animate-spin text-muted-foreground" />
      </div>
      <div className="space-y-1">
        <p className="text-sm font-semibold text-foreground-strong">
          Provisioning your session
        </p>
        <p className="max-w-sm text-xs text-muted-foreground">
          Negotiating a secure stream with the isolated browser.
        </p>
      </div>
    </div>
  );
}

function SessionState() {
  const tabs = useBrowserStore((state) => state.tabs);
  const activeTabId = useBrowserStore((state) => state.activeTabId);
  const connection = useBrowserStore((state) => state.connection);
  const stream = useBrowserStore((state) => state.stream);
  const activeTab = tabs.find((tab) => tab.id === activeTabId);

  if (connection === "connecting") return <ConnectingState />;
  // A tab with no address is a new tab, live session or not: the user picks
  // where to go from here rather than landing on someone's home page.
  if (!activeTab?.url) return <NewTabPage />;
  if (stream) return <BrowserScreen stream={stream} />;
  return <DisconnectedState url={activeTab.url} />;
}

export default function BrowserViewport() {
  return (
    <div className="min-h-0 flex-1 overflow-hidden bg-black/15">
      <SessionState />
    </div>
  );
}
