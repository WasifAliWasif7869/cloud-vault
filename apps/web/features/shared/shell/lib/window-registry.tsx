import ImageViewerAppIcon from "@/components/icons/image-viewer-app-icon";
import VlcAppIcon from "@/components/icons/vlc-app-icon";
import AudioPlayer from "@/features/shared/applications/audio-player";
import ImageViewer from "@/features/shared/applications/image-viewer";
import PdfViewer from "@/features/shared/applications/pdf-viewer";
import TextViewer from "@/features/shared/applications/text-viewer";
import VideoPlayer from "@/features/shared/applications/video-player";
import type { DocumentItem } from "@/features/shared/types/documents";
import { FileAudioIcon, FileTextIcon } from "lucide-react";
import type { WindowKind } from "@/components/shared/floating-window/host";
import { SHELL_APPS } from "./apps";

export const WINDOW_REGISTRY: Record<string, WindowKind> = {
  ...Object.fromEntries(
    SHELL_APPS.map((app) => [
      app.id,
      { Icon: app.Icon, render: () => app.render },
    ]),
  ),
  "image-viewer": {
    Icon: ImageViewerAppIcon,
    render: (data) => <ImageViewer document={data as DocumentItem} />,
  },
  "video-player": {
    Icon: VlcAppIcon,
    render: (data) => <VideoPlayer document={data as DocumentItem} />,
  },
  "pdf-viewer": {
    Icon: FileTextIcon,
    render: (data) => <PdfViewer document={data as DocumentItem} />,
  },
  "audio-player": {
    Icon: FileAudioIcon,
    render: (data) => <AudioPlayer document={data as DocumentItem} />,
  },
  "text-viewer": {
    Icon: FileTextIcon,
    render: (data) => <TextViewer document={data as DocumentItem} />,
  },
};
