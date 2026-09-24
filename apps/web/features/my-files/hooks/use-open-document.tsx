import PNG from "@/components/icons/files-cons/png";
import MKV from "@/components/icons/files-cons/mkv";
import AudioPlayer from "@/features/shared/applications/audio-player";
import ImageViewer from "@/features/shared/applications/image-viewer";
import PdfViewer from "@/features/shared/applications/pdf-viewer";
import TextViewer from "@/features/shared/applications/text-viewer";
import VideoPlayer from "@/features/shared/applications/video-player";
import { DocumentItem } from "@/features/shared/types/documents";
import { useWindowsStore } from "@/stores/use-windows-store";
import { FileAudioIcon, FileTextIcon } from "lucide-react";
import { useDocumentFilters } from "./use-documents-filters";
import { useDocumentsSection } from "./use-documents-section";

export function useOpenDocument() {
  const openWindow = useWindowsStore((state) => state.openWindow);
  const { isTrashed } = useDocumentsSection();
  const { setParentId } = useDocumentFilters();

  return (document: DocumentItem) => {
    if (document.type === "folder") {
      if (isTrashed) return;
      setParentId(document.documentId, document.connectorId);
    } else if (document.mimeType.startsWith("image/")) {
      openWindow({
        id: "image-viewer",
        data: document,
        meta: {
          title: document.name,
          icon: <PNG className="size-5" />,
          color: "indigo",
        },
        render: <ImageViewer document={document} />,
      });
    } else if (document.mimeType.startsWith("video/")) {
      openWindow({
        id: "video-player",
        data: document,
        meta: {
          title: document.name,
          icon: <MKV className="size-5" />,
          color: "violet",
        },
        render: <VideoPlayer document={document} />,
      });
    } else if (document.mimeType === "application/pdf") {
      openWindow({
        id: "pdf-viewer",
        data: document,
        meta: {
          title: document.name,
          icon: <FileTextIcon className="size-5" />,
          color: "rose",
        },
        render: <PdfViewer document={document} />,
      });
    } else if (document.mimeType.startsWith("audio/")) {
      openWindow({
        id: "audio-player",
        data: document,
        meta: {
          title: document.name,
          icon: <FileAudioIcon className="size-5" />,
          color: "teal",
        },
        render: <AudioPlayer document={document} />,
      });
    } else if (document.mimeType.startsWith("text/")) {
      openWindow({
        id: "text-viewer",
        data: document,
        meta: {
          title: document.name,
          icon: <FileTextIcon className="size-5" />,
          color: "slate",
        },
        render: <TextViewer document={document} />,
      });
    }
  };
}
