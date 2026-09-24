"use client";

import BackgroundImage from "@/components/shared/background-image";
import ActivitiesOverlay from "@/features/shared/shell/activities";
import Desktop from "@/features/shared/shell/desktop";
import Dock from "@/features/shared/shell/dock";
import FilesOutlet from "@/features/shared/shell/files-window/files-outlet";
import TopBar from "@/features/shared/shell/top-bar";
import dynamic from "next/dynamic";
import React from "react";

const FloatingWindowsHost = dynamic(
  () =>
    import("@/components/shared/floating-window").then(
      (m) => m.FloatingWindowsHost,
    ),
  { ssr: false },
);

const UploadManager = dynamic(
  () => import("@/features/shared/applications/upload-manager"),
  { ssr: false },
);

export default function DashboardShell({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="isolate relative flex h-screen flex-col overflow-hidden">
      <BackgroundImage />
      <TopBar />
      <div className="relative flex min-h-0 grow">
        <Dock />
        <main
          data-slot="workarea"
          className="relative min-w-0 grow overflow-hidden"
        >
          <Desktop />
          <FloatingWindowsHost />
          <UploadManager />
        </main>
      </div>
      <FilesOutlet>{children}</FilesOutlet>
      <ActivitiesOverlay />
    </div>
  );
}
