"use client";

import MainFooter from "@/features/shared/main-footer";
import NavHeader from "@/features/shared/nav-header";
import Navbar from "@/features/shared/navbar";
import AppSidebar from "@/features/shared/sidebar";
import React from "react";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="overflow-hidden h-screen flex flex-col">
      <div
        className="flex grow overflow-hidden relative"
        id="main-window-container"
      >
        <AppSidebar />
        <main className="grow overflow-hidden flex flex-col max-h-screen">
          <Navbar />
          <NavHeader />
          {children}
        </main>
      </div>
      <MainFooter />
    </div>
  );
}
