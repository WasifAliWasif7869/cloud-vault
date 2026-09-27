"use client";

import { useDraggablePanel } from "@/hooks/use-draggable-panel";
import { useUploadStore } from "@/stores/use-upload-store";
import { useEffect, useState } from "react";
import { CompletedFiles } from "./components/groups/completed-files";
import { ErroredFiles } from "./components/groups/errored-files";
import { PausedFiles } from "./components/groups/paused-files";
import { UploadingFiles } from "./components/groups/uploading-files";
import { VerifyingFiles } from "./components/groups/verifying-files";
import { UploadManagerHeader } from "./components/upload-manager-header";
import { restoreUploads } from "./lib/upload-manager";

export default function UploadManager() {
  const hasFiles = useUploadStore((s) => s.files.length > 0);
  const [collapsed, setCollapsed] = useState(false);
  const { setPanelRef, setHandleRef } = useDraggablePanel();

  useEffect(() => {
    restoreUploads();
  }, []);

  if (!hasFiles) return null;

  return (
    <section
      ref={setPanelRef}
      aria-label="Uploads"
      className="bg-window shadow-window absolute right-4 bottom-4 z-30 flex max-h-[min(28rem,70%)] w-96 flex-col overflow-hidden rounded-window border border-window-border"
    >
      <div ref={setHandleRef}>
        <UploadManagerHeader
          collapsed={collapsed}
          onToggleCollapsed={() => setCollapsed((value) => !value)}
        />
      </div>
      {!collapsed && (
        <div className="min-h-0 flex-1 overflow-y-auto">
          <VerifyingFiles />
          <UploadingFiles />
          <PausedFiles />
          <CompletedFiles />
          <ErroredFiles />
        </div>
      )}
    </section>
  );
}
