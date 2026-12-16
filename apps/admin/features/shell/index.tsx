"use client";

import { TooltipProvider } from "@cloudvault/ui/components/tooltip";
import type { ReactNode } from "react";
import Sidebar from "./components/sidebar";
import TopBar from "./components/top-bar";

export default function AdminShell({ children }: { children: ReactNode }) {
  return (
    <TooltipProvider delay={500}>
      <div className="flex h-screen overflow-hidden bg-surface-1">
        <Sidebar />
        <div className="flex min-w-0 grow flex-col">
          <TopBar />
          <main className="min-h-0 grow overflow-y-auto">{children}</main>
        </div>
      </div>
    </TooltipProvider>
  );
}
