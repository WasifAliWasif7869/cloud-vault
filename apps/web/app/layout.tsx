import { Ubuntu_Sans, Ubuntu_Sans_Mono } from "next/font/google";
import type { Metadata, Viewport } from "next";
import "./globals.css";
import NuqsProvider from "../providers/nuqs-provider";
import ReactQueryProvider from "../providers/react-query-provider";
import ToasterProvider from "@/providers/toaster-provider";
import NavigationStack from "@/providers/navigation-stack";
import SocketProvider from "@/providers/socket-provider";
import GlobalSocketEvents from "@/providers/global-socket-events";
import MotionProvider from "@/providers/motion-provider";
import ThemeProvider from "@/providers/theme-provider";
import { Suspense } from "react";
import ServiceWorkerRegistration from "@/providers/service-worker-registration";
import FaroInstrumentation from "@/providers/faro-instrumentation";
import { APP_BACKGROUND_COLOR } from "@/lib/constants";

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
  applicationName: "CloudVault",
  appleWebApp: {
    capable: true,
    title: "CloudVault",
    statusBarStyle: "black",
  },
  openGraph: {
    title: "Cloud Vault",
    description:
      "Securely store, manage, and sync your files with Cloud Vault. Connect your Google Drive for real-time synchronization and centralized file management.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: APP_BACKGROUND_COLOR,
  colorScheme: "dark light",
};

const ubuntuSans = Ubuntu_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const ubuntuSansMono = Ubuntu_Sans_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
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
      className={`${ubuntuSans.variable} ${ubuntuSansMono.variable} h-full antialiased font-sans overflow-hidden`}
    >
      <body className="min-h-full flex flex-col bg-background">
        <ThemeProvider>
          <MotionProvider>
            <NuqsProvider>
              <ToasterProvider />
              <ServiceWorkerRegistration />
              <FaroInstrumentation />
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
          </MotionProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
