import { isMediaCdnUrl } from "@/lib/media-cdn";
import {
  isHLSProvider,
  type MediaProviderAdapter,
  type MediaProviderChangeEvent,
} from "@vidstack/react";
import type { DocumentItem } from "../../../types/documents";

const BACKEND_URL = process.env.NEXT_PUBLIC_BASE_BACKEND_URL ?? "";

export const videoSource = (document: DocumentItem) => ({
  src: document.fileUri!,
  type: document.fileUri?.includes(".m3u8")
    ? ("application/x-mpegurl" as const)
    : ("video/mp4" as const),
});

export const configureHlsProvider = (
  provider: MediaProviderAdapter | null,
  event: MediaProviderChangeEvent,
) => {
  if (!isHLSProvider(provider)) return;
  event.target.qualities.switch = "next";
  provider.library = () => import("hls.js");
  provider.config = {
    xhrSetup: (xhr, url) => {
      xhr.withCredentials =
        (!!BACKEND_URL && url.startsWith(BACKEND_URL)) || isMediaCdnUrl(url);
    },
  };
};
