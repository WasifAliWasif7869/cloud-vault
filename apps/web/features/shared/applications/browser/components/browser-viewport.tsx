"use client";

import EmptyState from "@/components/shared/empty-state";
import { Button } from "@cloudvault/ui/components/button";
import { useBrowserStore } from "@/stores/use-browser-store";
import { Loader2, PlugZap, RotateCw } from "lucide-react";
import { displayUrl, NATIVE_CHROME_UI } from "../lib/browser";
import { openUrl } from "../lib/rbi-session";
import BrowserScreen from "./browser-screen";
import NativeDisconnectedState from "./native-disconnected-state";
import NewTabPage from "./new-tab/new-tab-page";

function DisconnectedState({ url }: { url: string }) {
  return (
    <div className="flex h-full flex-col items-center justify-center px-6">
      <EmptyState
        icon={<PlugZap />}
        title="Couldn't reach the isolated browser"
        description={
          <>
            <span className="text-foreground">{displayUrl(url)}</span>{" "}
            didn&apos;t load because no session could be provisioned.
          </>
        }
      >
        <Button
          size="sm"
          variant="secondary"
          className="mt-2"
          onClick={() => void openUrl(url)}
        >
          <RotateCw />
          Try again
        </Button>
      </EmptyState>
    </div>
  );
}

function ConnectingState() {
  return (
    <div className="flex h-full flex-col items-center justify-center px-6">
      <EmptyState
        icon={<Loader2 className="animate-spin" />}
        title="Provisioning your session"
        description="Negotiating a secure stream with the isolated browser."
      />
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
  if (NATIVE_CHROME_UI) {
    return stream ? (
      <BrowserScreen stream={stream} />
    ) : (
      <NativeDisconnectedState />
    );
  }
  // A tab with no address is a new tab, live session or not: the user picks
  // where to go from here rather than landing on someone's home page.
  if (!activeTab?.url) return <NewTabPage />;
  if (stream) return <BrowserScreen stream={stream} />;
  return <DisconnectedState url={activeTab.url} />;
}

export default function BrowserViewport() {
  return (
    <div
      data-native={NATIVE_CHROME_UI || undefined}
      className="min-h-0 flex-1 overflow-hidden border-t border-border bg-surface-0 data-native:border-t-0"
    >
      <SessionState />
    </div>
  );
}
