import type { MetadataRoute } from "next";
import { APP_BACKGROUND_COLOR } from "@/lib/constants";
import { ROUTES } from "@/lib/routes";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "CloudVault",
    short_name: "CloudVault",
    description:
      "Your own cloud storage and your Google Drive in one place, with previews, sharing and an AI assistant.",
    start_url: ROUTES.MY_FILES,
    scope: "/",
    display: "standalone",
    background_color: APP_BACKGROUND_COLOR,
    theme_color: APP_BACKGROUND_COLOR,
    categories: ["productivity", "utilities"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      {
        src: "/icons/maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
