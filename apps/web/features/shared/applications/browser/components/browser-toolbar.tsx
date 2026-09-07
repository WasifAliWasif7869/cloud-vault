"use client";

import { Button } from "@/components/ui/button";
import { useBrowserStore } from "@/stores/use-browser-store";
import {
  ArrowLeft,
  ArrowRight,
  Loader2,
  Lock,
  PlugZap,
  RotateCw,
  Search,
  Unplug,
} from "lucide-react";
import { useState, type FormEvent } from "react";
import { displayUrl, normalizeUrl } from "../lib/browser";
import {
  connectBrowser,
  disconnectBrowser,
  sendBrowserInput,
} from "../lib/rbi-session";

const CONNECT_LABELS = {
  idle: "Connect",
  connecting: "Connecting",
  connected: "Disconnect",
} as const;

export default function BrowserToolbar() {
  const activeTabId = useBrowserStore((state) => state.activeTabId);
  const tabs = useBrowserStore((state) => state.tabs);
  const navigate = useBrowserStore((state) => state.navigate);
  const connection = useBrowserStore((state) => state.connection);
  const connected = connection === "connected";
  const activeTab = tabs.find((tab) => tab.id === activeTabId);

  const [draft, setDraft] = useState("");
  const [invalid, setInvalid] = useState(false);

  const value = draft || (activeTab ? displayUrl(activeTab.url) : "");

  const goTo = (id: string, url: string) => {
    navigate(id, url);
    sendBrowserInput({ type: "navigate", url });
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!activeTab) return;
    const url = normalizeUrl(value);
    if (!url) {
      setInvalid(true);
      return;
    }
    setInvalid(false);
    setDraft("");
    goTo(activeTab.id, url);
  };

  const handleConnection = () => {
    if (connection === "idle") {
      connectBrowser();
      return;
    }
    disconnectBrowser();
  };

  return (
    <div className="flex shrink-0 items-center gap-1 border-b border-white/10 px-2 py-1.5">
      <Button
        size="icon-sm"
        variant="ghost"
        aria-label="Back"
        disabled={!connected}
        onClick={() => sendBrowserInput({ type: "back" })}
      >
        <ArrowLeft />
      </Button>
      <Button
        size="icon-sm"
        variant="ghost"
        aria-label="Forward"
        disabled={!connected}
        onClick={() => sendBrowserInput({ type: "forward" })}
      >
        <ArrowRight />
      </Button>
      <Button
        size="icon-sm"
        variant="ghost"
        aria-label="Reload"
        disabled={!connected}
        onClick={() => sendBrowserInput({ type: "reload" })}
      >
        <RotateCw />
      </Button>

      <form onSubmit={handleSubmit} className="min-w-0 flex-1">
        <div
          data-invalid={invalid || undefined}
          className="flex h-8 items-center gap-2 rounded-full border border-white/10 bg-black/25 px-3 focus-within:border-ring data-invalid:border-destructive"
        >
          {activeTab?.url ? (
            <Lock className="size-3.5 shrink-0 text-success" />
          ) : (
            <Search className="size-3.5 shrink-0 text-muted-foreground" />
          )}
          <input
            value={value}
            onChange={(event) => {
              setDraft(event.target.value);
              setInvalid(false);
            }}
            placeholder="Enter an address, e.g. example.com"
            aria-label="Address"
            aria-invalid={invalid || undefined}
            spellCheck={false}
            className="min-w-0 flex-1 bg-transparent text-xs outline-none placeholder:text-muted-foreground"
          />
        </div>
      </form>

      <Button
        size="sm"
        variant={connection === "connected" ? "secondary" : "default"}
        className="shrink-0"
        disabled={connection === "connecting"}
        onClick={handleConnection}
      >
        {connection === "connecting" ? (
          <Loader2 className="animate-spin" />
        ) : connection === "connected" ? (
          <Unplug />
        ) : (
          <PlugZap />
        )}
        {CONNECT_LABELS[connection]}
      </Button>
    </div>
  );
}
