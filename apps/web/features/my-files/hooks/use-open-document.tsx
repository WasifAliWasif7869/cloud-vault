import { pendingStatus } from "@/features/shared/common/documents/lib/document-status";
import { DocumentItem } from "@/features/shared/types/documents";
import { useWindowsStore } from "@/stores/use-windows-store";
import { toast } from "sonner";
import { documentAppOf, documentWindowId } from "../lib/document-windows";
import { useDocumentFilters } from "./use-documents-filters";
import { useDocumentsSection } from "./use-documents-section";

interface OpenDocumentOptions {
  startTime?: number;
  newWindow?: boolean;
}

const findDocumentWindowId = (appId: string, documentId: string) => {
  const { byId, order } = useWindowsStore.getState();
  return order.findLast((id) => {
    const window = byId[id];
    return (
      window?.meta.appId === appId &&
      (window.data as DocumentItem | undefined)?.documentId === documentId
    );
  });
};

export function useOpenDocument() {
  const openWindow = useWindowsStore((state) => state.openWindow);
  const { isTrashed } = useDocumentsSection();
  const { setParentId } = useDocumentFilters();

  return (
    document: DocumentItem,
    { startTime, newWindow }: OpenDocumentOptions = {},
  ) => {
    if (pendingStatus(document)) return;
    if (document.type === "folder") {
      if (isTrashed) return;
      setParentId(document.documentId, document.connectorId);
      return;
    }

    const app = documentAppOf(document);
    if (!app) {
      toast.info(`No app can open “${document.name}”`, {
        description: "Download it to open it on your device.",
      });
      return;
    }

    const id = newWindow
      ? documentWindowId(app.appId, document.documentId)
      : (findDocumentWindowId(app.appId, document.documentId) ?? app.appId);

    openWindow({
      id,
      data: app.playable ? { ...document, startTime } : document,
      meta: { title: document.name, appId: app.appId, color: app.color },
    });
  };
}
