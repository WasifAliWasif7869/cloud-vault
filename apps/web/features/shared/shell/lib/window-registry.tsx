import AudioPlayerAppIcon from "@/components/icons/audio-player-app-icon";
import ImageViewerAppIcon from "@/components/icons/image-viewer-app-icon";
import VlcAppIcon from "@/components/icons/vlc-app-icon";
import AudioPlayer from "@/features/shared/applications/audio-player";
import ImageViewer from "@/features/shared/applications/image-viewer";
import TextViewer from "@/features/shared/applications/text-viewer";
import VideoPlayer from "@/features/shared/applications/video-player";
import type {
  DocumentItem,
  PlayableDocument,
} from "@/features/shared/types/documents";
import {
  FilePenLineIcon,
  FileSpreadsheetIcon,
  FileTextIcon,
} from "lucide-react";
import dynamic from "next/dynamic";
import type { WindowKind } from "@/components/shared/floating-window/host";
import { SHELL_APPS } from "./apps";

const PdfViewer = dynamic(
  () => import("@/features/shared/applications/pdf-viewer"),
  { ssr: false },
);

const SpreadsheetViewer = dynamic(
  () => import("@/features/shared/applications/spreadsheet-viewer"),
  { ssr: false },
);

const WordViewer = dynamic(
  () => import("@/features/shared/applications/word-viewer"),
  { ssr: false },
);

const MarkdownEditor = dynamic(
  () => import("@/features/shared/applications/markdown-editor"),
  { ssr: false },
);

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
    render: (data) => <VideoPlayer document={data as PlayableDocument} />,
  },
  "pdf-viewer": {
    Icon: FileTextIcon,
    render: (data) => <PdfViewer document={data as DocumentItem} />,
  },
  "audio-player": {
    Icon: AudioPlayerAppIcon,
    render: (data) => <AudioPlayer document={data as PlayableDocument} />,
  },
  "text-viewer": {
    Icon: FileTextIcon,
    render: (data) => <TextViewer document={data as DocumentItem} />,
  },
  "spreadsheet-viewer": {
    Icon: FileSpreadsheetIcon,
    render: (data) => <SpreadsheetViewer document={data as DocumentItem} />,
  },
  "word-viewer": {
    Icon: FileTextIcon,
    render: (data) => <WordViewer document={data as DocumentItem} />,
  },
  "markdown-editor": {
    Icon: FilePenLineIcon,
    render: (data) => <MarkdownEditor document={data as DocumentItem} />,
  },
};
