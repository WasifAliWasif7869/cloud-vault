import { pendingStatus } from "@/features/shared/common/documents/lib/document-status";
import { DocumentItem } from "@/features/shared/types/documents";
import { useWindowsStore } from "@/stores/use-windows-store";
import { useDocumentFilters } from "./use-documents-filters";
import { useDocumentsSection } from "./use-documents-section";

export function useOpenDocument() {
  const openWindow = useWindowsStore((state) => state.openWindow);
  const { isTrashed } = useDocumentsSection();
  const { setParentId } = useDocumentFilters();

  return (document: DocumentItem) => {
    if (pendingStatus(document)) return;
    if (document.type === "folder") {
      if (isTrashed) return;
      setParentId(document.documentId, document.connectorId);
    } else if (document.mimeType.startsWith("image/")) {
      openWindow({
        id: "image-viewer",
        data: document,
        meta: { title: document.name, color: "indigo" },
      });
    } else if (document.mimeType.startsWith("video/")) {
      openWindow({
        id: "video-player",
        data: document,
        meta: { title: document.name, color: "violet" },
      });
    } else if (document.mimeType === "application/pdf") {
      openWindow({
        id: "pdf-viewer",
        data: document,
        meta: { title: document.name, color: "rose" },
      });
    } else if (document.mimeType.startsWith("audio/")) {
      openWindow({
        id: "audio-player",
        data: document,
        meta: { title: document.name, color: "teal" },
      });
    } else if (document.mimeType.startsWith("text/")) {
      openWindow({
        id: "text-viewer",
        data: document,
        meta: { title: document.name, color: "slate" },
      });
    }
  };
}
