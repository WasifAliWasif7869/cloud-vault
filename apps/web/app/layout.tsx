import localFont from "next/font/local";
import type { Metadata } from "next";
import "./globals.css";
import NuqsProvider from "../providers/nuqs-provider";
import ReactQueryProvider from "../providers/react-query-provider";
import ToasterProvider from "@/providers/toaster-provider";
import NavigationStack from "@/providers/navigation-stack";
import SocketProvider from "@/providers/socket-provider";
import GlobalSocketEvents from "@/providers/global-socket-events";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: {
    template: "%s | CloudVault",
    default: "CloudVault",
  },
  description:
    "Securely store, manage, and sync your files with Cloud Vault. Connect your Google Drive for real-time synchronization and centralized file management.",
  keywords: [
    "cloud storage",
    "file management",
    "Google Drive sync",
    "secure files",
    "Cloud Vault",
  ],
  openGraph: {
    title: "Cloud Vault",
    description:
      "Securely store, manage, and sync your files with Cloud Vault. Connect your Google Drive for real-time synchronization and centralized file management.",
    type: "website",
  },
};

const segoeUI = localFont({
  src: [
    {
      path: "./fonts/segoe-ui.ttf",
      weight: "400",
      style: "normal",
    },
    {
      path: "./fonts/segoe-ui-italic.ttf",
      weight: "400",
      style: "italic",
    },
    {
      path: "./fonts/segoe-ui-bold.ttf",
      weight: "700",
      style: "normal",
    },
    {
      path: "./fonts/segoe-ui-bold-italic.ttf",
      weight: "700",
      style: "italic",
    },
  ],
  variable: "--font-sans",
});

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${segoeUI.variable} h-full antialiased font-sans dark overflow-hidden`}
    >
      <body className="min-h-full flex flex-col bg-background">
        <NuqsProvider>
          <ToasterProvider />
          <Suspense fallback={null}>
            <NavigationStack />
          </Suspense>
          <ReactQueryProvider>
            <SocketProvider>
              <GlobalSocketEvents />
              {children}
            </SocketProvider>
          </ReactQueryProvider>
        </NuqsProvider>
      </body>
    </html>
  );
}
