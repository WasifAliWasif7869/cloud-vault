import Navbar from "@/features/shared/navbar";
import AppSidebar from "@/features/shared/sidebar";
import { SidebarProvider } from "@/components/ui/sidebar";
import { getProfile } from "@/lib/get-profile";
import {
  dehydrate,
  HydrationBoundary,
  QueryClient,
} from "@tanstack/react-query";
import React from "react";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const queryClient = new QueryClient();
  await queryClient.prefetchQuery({
    queryKey: ["profile", "info"],
    queryFn: getProfile,
  });

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <SidebarProvider>
        <AppSidebar />
        <main className="grow overflow-hidden">
          <Navbar />
          {children}
        </main>
      </SidebarProvider>
    </HydrationBoundary>
  );
}
