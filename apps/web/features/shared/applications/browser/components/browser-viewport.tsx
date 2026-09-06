"use client";

import { useBrowserStore } from "@/stores/use-browser-store";
import { Globe, Loader2, PlugZap, VenetianMask } from "lucide-react";
import { displayUrl, isAnonymous } from "../lib/browser";
import BrowserScreen from "./browser-screen";

function NewTabState() {
  const mode = useBrowserStore((state) => state.mode);
  const anonymous = isAnonymous(mode);
  const Icon = anonymous ? VenetianMask : Globe;

  return (
    <div className="flex h-full flex-col items-center justify-center gap-3 px-6 text-center">
      <div
        data-anonymous={anonymous || undefined}
        className="grid size-16 place-items-center rounded-2xl bg-white/5 text-muted-foreground data-anonymous:bg-warning-muted data-anonymous:text-warning"
      >
        <Icon className="size-8" />
      </div>
      <div className="space-y-1">
        <p className="text-sm font-semibold text-foreground-strong">
          {anonymous ? "You're browsing anonymously" : "New tab"}
        </p>
        <p className="max-w-sm text-xs text-muted-foreground">
          {anonymous
            ? "This session keeps nothing. Tabs, history and site data are dropped the moment you close this window."
            : "Your tabs and site data are kept, so this session picks up where you left off."}
        </p>
      </div>
    </div>
  );
}

function DisconnectedState({ url }: { url: string }) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-3 px-6 text-center">
      <div className="grid size-16 place-items-center rounded-2xl bg-white/5">
        <PlugZap className="size-8 text-muted-foreground" />
      </div>
      <div className="space-y-1">
        <p className="text-sm font-semibold text-foreground-strong">
          No proxy session available
        </p>
        <p className="max-w-sm text-xs text-muted-foreground">
          The isolated browser backend isn&apos;t connected yet, so{" "}
          <span className="text-foreground">{displayUrl(url)}</span> can&apos;t
          be loaded. Hit <span className="text-foreground">Connect</span> to
          provision a session — the page will render right here.
        </p>
      </div>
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
  if (stream) return <BrowserScreen stream={stream} />;
  if (activeTab?.url) return <DisconnectedState url={activeTab.url} />;
  return <NewTabState />;
}

export default function BrowserViewport() {
  return (
    <div className="min-h-0 flex-1 overflow-hidden bg-black/15">
      <SessionState />
    </div>
  );
}
