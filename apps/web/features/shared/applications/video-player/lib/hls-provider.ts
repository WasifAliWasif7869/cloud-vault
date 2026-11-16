import {
  isHLSProvider,
  type MediaProviderAdapter,
  type MediaProviderChangeEvent,
} from "@vidstack/react";
import type { DocumentItem } from "../../../types/documents";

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
    xhrSetup: (xhr) => {
      xhr.withCredentials = true;
    },
  };
};
