"use client";

import { SidebarProvider } from "@/components/ui/sidebar";
import Navbar from "@/features/shared/navbar";
import AppSidebar from "@/features/shared/sidebar";
import React from "react";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SidebarProvider>
      <AppSidebar />
      <main className="grow overflow-hidden flex flex-col max-h-screen">
        <Navbar />
        {children}
      </main>
    </SidebarProvider>
  );
}
