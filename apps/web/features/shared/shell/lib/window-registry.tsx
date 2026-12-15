import AudioPlayerAppIcon from "@/components/icons/audio-player-app-icon";
import FileTypeIcon from "@/components/icons/files-cons/file-type-icon";
import ImageViewerAppIcon from "@/components/icons/image-viewer-app-icon";
import VlcAppIcon from "@/components/icons/vlc-app-icon";
import type { WindowKind } from "@/components/shared/floating-window/host";
import Loader from "@/components/shared/loader";
import AudioPlayer from "@/features/shared/applications/audio-player";
import ImageViewer from "@/features/shared/applications/image-viewer";
import TextViewer from "@/features/shared/applications/text-viewer";
import VideoPlayer from "@/features/shared/applications/video-player";
import {
  FILE_CATEGORY_TONE,
  type FileCategory,
} from "@/features/shared/common/documents/file-type-icon/file-type";
import type {
  DocumentItem,
  PlayableDocument,
} from "@/features/shared/types/documents";
import { cn } from "@/lib/utils";
import dynamic from "next/dynamic";
import { SHELL_APPS } from "./apps";

const loading = () => <Loader size="lg" />;

const PdfViewer = dynamic(
  () => import("@/features/shared/applications/pdf-viewer"),
  { ssr: false, loading },
);

const SpreadsheetViewer = dynamic(
  () => import("@/features/shared/applications/spreadsheet-viewer"),
  { ssr: false, loading },
);

const WordViewer = dynamic(
  () => import("@/features/shared/applications/word-viewer"),
  { ssr: false, loading },
);

const MarkdownEditor = dynamic(
  () => import("@/features/shared/applications/markdown-editor"),
  { ssr: false, loading },
);

const fileTypeAppIcon = (category: FileCategory, label: string) =>
  function FileTypeAppIcon({ className }: { className?: string }) {
    return (
      <FileTypeIcon
        category={category}
        label={label}
        className={cn(className, FILE_CATEGORY_TONE[category])}
      />
    );
  };

export const WINDOW_REGISTRY: Record<string, WindowKind> = {
  ...Object.fromEntries(
    SHELL_APPS.map((app) => [
      app.id,
      { label: app.label, Icon: app.Icon, render: () => app.render },
    ]),
  ),
  "image-viewer": {
    label: "Image Viewer",
    Icon: ImageViewerAppIcon,
    render: (data) => <ImageViewer document={data as DocumentItem} />,
  },
  "video-player": {
    label: "Video Player",
    Icon: VlcAppIcon,
    render: (data) => <VideoPlayer document={data as PlayableDocument} />,
  },
  "pdf-viewer": {
    label: "PDF Viewer",
    Icon: fileTypeAppIcon("pdf", "PDF"),
    render: (data) => <PdfViewer document={data as DocumentItem} />,
  },
  "audio-player": {
    label: "Audio Player",
    Icon: AudioPlayerAppIcon,
    render: (data) => <AudioPlayer document={data as PlayableDocument} />,
  },
  "text-viewer": {
    label: "Text Viewer",
    Icon: fileTypeAppIcon("document", "TXT"),
    render: (data) => <TextViewer document={data as DocumentItem} />,
  },
  "spreadsheet-viewer": {
    label: "Spreadsheet Viewer",
    Icon: fileTypeAppIcon("spreadsheet", "XLS"),
    render: (data) => <SpreadsheetViewer document={data as DocumentItem} />,
  },
  "word-viewer": {
    label: "Word Viewer",
    Icon: fileTypeAppIcon("document", "DOC"),
    render: (data) => <WordViewer document={data as DocumentItem} />,
  },
  "markdown-editor": {
    label: "Markdown Editor",
    Icon: fileTypeAppIcon("document", "MD"),
    render: (data) => <MarkdownEditor document={data as DocumentItem} />,
  },
};

export const windowKindOf = (window: {
  id: string;
  meta: { appId?: string };
}) => WINDOW_REGISTRY[window.meta.appId ?? window.id];
