import Navbar from "@/components/shared/navbar";
import AppSidebar from "@/components/shared/sidebar";
import { SidebarProvider } from "@/components/ui/sidebar";
import React from "react";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SidebarProvider>
      <AppSidebar />
      <main className="grow overflow-hidden">
        <Navbar />
        {children}
      </main>
    </SidebarProvider>
  );
}
