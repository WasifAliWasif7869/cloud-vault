"use client";

import BackgroundImage from "@/components/shared/background-image";
import MainFooter from "@/features/shared/main-footer";
import NavHeader from "@/features/shared/nav-header";
import Navbar from "@/features/shared/navbar";
import AppSidebar from "@/features/shared/sidebar";
import dynamic from "next/dynamic";
import React from "react";

const FloatingWindowsHost = dynamic(
  () =>
    import("@/components/shared/floating-window").then(
      (m) => m.FloatingWindowsHost,
    ),
  { ssr: false },
);

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="overflow-hidden h-screen flex flex-col relative isolate">
      <BackgroundImage />
      <div className="flex grow overflow-hidden relative">
        <AppSidebar />
        <main className="grow overflow-hidden flex flex-col max-h-screen">
          <Navbar />
          <NavHeader />
          {children}
        </main>
        <FloatingWindowsHost />
      </div>
      <MainFooter />
    </div>
  );
}
