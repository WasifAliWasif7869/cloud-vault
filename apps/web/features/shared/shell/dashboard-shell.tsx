"use client";

import BackgroundImage from "@/components/shared/background-image";
import { FloatingWindowsHost } from "@/components/shared/floating-window";
import AnnouncementBanner from "@/features/shared/announcement/announcement-banner";
import OfflineFilesSync from "@/features/offline-files/components/offline-files-sync";
import { warmOfflineShell } from "@/features/offline-files/lib/offline-page";
import ActivitiesOverlay from "@/features/shared/shell/activities";
import BootSplash from "@/features/shared/shell/boot-splash";
import Desktop from "@/features/shared/shell/desktop";
import Dock from "@/features/shared/shell/dock";
import ProductTour from "@/features/shared/shell/product-tour";
import FilesOutlet from "@/features/shared/shell/files-window/files-outlet";
import { useWindowRegistry } from "@/features/shared/shell/hooks/use-window-registry";
import MaintenanceBanner from "@/features/shared/shell/maintenance/maintenance-banner";
import MaintenanceScreen from "@/features/shared/shell/maintenance/maintenance-screen";
import TopBar from "@/features/shared/shell/top-bar";
import { TooltipProvider } from "@cloudvault/ui/components/tooltip";
import { useShellLayoutHydrated } from "@/hooks/use-shell-layout-hydrated";
import { useWindowsHydrated } from "@/hooks/use-windows-hydrated";
import { useBrowserStore } from "@/stores/use-browser-store";
import { useFilesTableColumns } from "@/stores/use-files-table-columns";
import { useShellLayout } from "@/stores/use-shell-layout";
import { useOfflineFiles } from "@/stores/use-offline-files";
import { useWindowsStore } from "@/stores/use-windows-store";
import dynamic from "next/dynamic";
import React, { useEffect } from "react";

const UploadManager = dynamic(
  () => import("@/features/shared/applications/upload-manager"),
  { ssr: false },
);

const DownloadManager = dynamic(
  () => import("@/features/shared/applications/download-manager"),
  { ssr: false },
);

export default function DashboardShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const hydrated = useWindowsHydrated();
  const layoutHydrated = useShellLayoutHydrated();
  const registry = useWindowRegistry();

  useEffect(() => {
    useWindowsStore.persist.rehydrate();
    useBrowserStore.persist.rehydrate();
    useFilesTableColumns.persist.rehydrate();
    useShellLayout.persist.rehydrate();
    void Promise.resolve(useOfflineFiles.persist.rehydrate()).then(
      warmOfflineShell,
    );
  }, []);

  return (
    <TooltipProvider delay={500}>
      <div className="isolate relative flex h-screen flex-col overflow-hidden">
        <BackgroundImage />
        <TopBar />
        <MaintenanceBanner />
        <AnnouncementBanner />
        <div
          data-hydrated={(hydrated && layoutHydrated) || undefined}
          className="relative flex min-h-0 grow opacity-0 transition-opacity duration-(--duration-fast) ease-out-quad data-hydrated:opacity-100"
        >
          <Dock />
          <main
            data-slot="workarea"
            className="relative min-w-0 grow overflow-hidden"
          >
            <Desktop />
            {hydrated && <FloatingWindowsHost registry={registry} />}
            <UploadManager />
            <DownloadManager />
            <OfflineFilesSync />
          </main>
        </div>
        <FilesOutlet>{children}</FilesOutlet>
        <ActivitiesOverlay />
        <MaintenanceScreen />
        <BootSplash />
        <ProductTour />
      </div>
    </TooltipProvider>
  );
}
