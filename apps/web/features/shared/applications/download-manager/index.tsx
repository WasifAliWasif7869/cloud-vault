"use client";

import { useDraggablePanel } from "@/hooks/use-draggable-panel";
import { useDownloadStore } from "@/stores/use-download-store";
import { useUploadStore } from "@/stores/use-upload-store";
import { useEffect, useState } from "react";
import DownloadManagerHeader from "./components/download-manager-header";
import ActiveDownloads from "./components/groups/active-downloads";
import CompletedDownloads from "./components/groups/completed-downloads";
import FailedDownloads from "./components/groups/failed-downloads";
import PausedDownloads from "./components/groups/paused-downloads";
import { useZipPlanProgressEvents } from "./hooks/use-zip-plan-progress-events";
import { restoreDownloads } from "./lib/download-manager";

export default function DownloadManager() {
  const hasItems = useDownloadStore((s) => s.items.length > 0);
  const hasUploads = useUploadStore((s) => s.files.length > 0);
  const [collapsed, setCollapsed] = useState(false);
  const { setPanelRef, setHandleRef } = useDraggablePanel();
  useZipPlanProgressEvents();

  useEffect(() => {
    restoreDownloads();
  }, []);

  if (!hasItems) return null;

  return (
    <section
      ref={setPanelRef}
      aria-label="Downloads"
      data-beside-uploads={hasUploads || undefined}
      className="bg-window shadow-window absolute right-4 bottom-4 z-30 flex max-h-[min(28rem,70%)] w-96 flex-col overflow-hidden rounded-window border border-window-border data-beside-uploads:right-[26rem]"
    >
      <div ref={setHandleRef}>
        <DownloadManagerHeader
          collapsed={collapsed}
          onToggleCollapsed={() => setCollapsed((value) => !value)}
        />
      </div>
      {!collapsed && (
        <div className="min-h-0 flex-1 overflow-y-auto">
          <ActiveDownloads />
          <PausedDownloads />
          <FailedDownloads />
          <CompletedDownloads />
        </div>
      )}
    </section>
  );
}
