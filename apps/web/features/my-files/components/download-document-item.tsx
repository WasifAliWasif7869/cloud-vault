import { ContextMenuItem } from "@/components/ui/context-menu";
import { startDownload } from "@/features/shared/applications/download-manager/lib/download-manager";
import { pendingStatus } from "@/features/shared/common/documents/lib/document-status";
import type { DocumentItem } from "@/features/shared/types/documents";
import { useDocumentsSection } from "../hooks/use-documents-section";

const GOOGLE_APPS_MIME_PREFIX = "application/vnd.google-apps.";

export default function DownloadDocumentItem({
  document,
}: {
  document: DocumentItem;
}) {
  const { isTrashed } = useDocumentsSection();
  if (
    isTrashed ||
    document.type === "folder" ||
    document.mimeType?.startsWith(GOOGLE_APPS_MIME_PREFIX)
  ) {
    return null;
  }

  return (
    <ContextMenuItem
      disabled={!!pendingStatus(document)}
      onClick={() => startDownload(document)}
    >
      Download
    </ContextMenuItem>
  );
}
