import { Ubuntu_Sans, Ubuntu_Sans_Mono } from "next/font/google";
import type { Metadata } from "next";
import "./globals.css";
import NuqsProvider from "@/providers/nuqs-provider";
import ReactQueryProvider from "@/providers/react-query-provider";
import ToasterProvider from "@/providers/toaster-provider";
import FaroInstrumentation from "@/providers/faro-instrumentation";

export const metadata: Metadata = {
  title: {
    template: "%s | CloudVault Admin",
    default: "CloudVault Admin",
  },
  description: "Manage CloudVault users, plans, settings and background jobs.",
  robots: { index: false, follow: false },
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
      className={`${ubuntuSans.variable} ${ubuntuSansMono.variable} h-full antialiased font-sans dark`}
    >
      <body className="min-h-full flex flex-col bg-background">
        <NuqsProvider>
          <ToasterProvider />
          <FaroInstrumentation />
          <ReactQueryProvider>{children}</ReactQueryProvider>
        </NuqsProvider>
      </body>
    </html>
  );
}
