"use client";

import FilesHeaderBar from "@/features/shared/files-shell/header-bar";
import PlacesSidebar from "@/features/shared/files-shell/places-sidebar";
import { useFilesWindow } from "@/stores/use-files-window";
import type { ReactNode } from "react";
import { createPortal } from "react-dom";

export default function FilesOutlet({ children }: { children: ReactNode }) {
  const outlet = useFilesWindow((state) => state.outlet);

  if (!outlet) return null;

  return createPortal(
    <>
      <PlacesSidebar />
      <div className="flex min-w-0 grow flex-col overflow-hidden">
        <FilesHeaderBar />
        {children}
      </div>
    </>,
    outlet,
  );
}
