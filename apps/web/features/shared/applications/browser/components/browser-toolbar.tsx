"use client";

import { Button } from "@/components/ui/button";
import { useBrowserStore } from "@/stores/use-browser-store";
import { ArrowLeft, ArrowRight, Lock, RotateCw, Search } from "lucide-react";
import { useState, type FormEvent } from "react";
import { displayUrl, normalizeUrl } from "../lib/browser";

export default function BrowserToolbar() {
  const activeTabId = useBrowserStore((state) => state.activeTabId);
  const tabs = useBrowserStore((state) => state.tabs);
  const navigate = useBrowserStore((state) => state.navigate);
  const activeTab = tabs.find((tab) => tab.id === activeTabId);

  const [draft, setDraft] = useState("");
  const [invalid, setInvalid] = useState(false);

  const value = draft || (activeTab ? displayUrl(activeTab.url) : "");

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
    navigate(activeTab.id, url);
  };

  return (
    <div className="flex shrink-0 items-center gap-1 border-b border-white/10 px-2 py-1.5">
      <Button size="icon-sm" variant="ghost" aria-label="Back" disabled>
        <ArrowLeft />
      </Button>
      <Button size="icon-sm" variant="ghost" aria-label="Forward" disabled>
        <ArrowRight />
      </Button>
      <Button
        size="icon-sm"
        variant="ghost"
        aria-label="Reload"
        disabled={!activeTab?.url}
        onClick={() => activeTab && navigate(activeTab.id, activeTab.url)}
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
    </div>
  );
}
