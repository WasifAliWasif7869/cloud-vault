import type { Metadata } from "next";
import Home from "@/features/home";

export const metadata: Metadata = {
  title: {
    absolute: "CloudVault — one calm home for your files and your Google Drive",
  },
  description:
    "CloudVault keeps your own cloud storage and your Google Drive in a single place. Resumable uploads, real previews for image, video and audio, folders, sharing and trash. Free plan included.",
  alternates: { canonical: "/" },
  openGraph: {
    title: "CloudVault — one calm home for your files and your Google Drive",
    description:
      "Your storage and your Google Drive in one quiet workspace. Resumable uploads, real previews, no clutter.",
    url: "/",
    type: "website",
  },
};

export default function HomePage() {
  return <Home />;
}
