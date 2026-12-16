import { ContextMenuItem } from "@cloudvault/ui/components/context-menu";
import { isDownloadableFile } from "@/features/shared/applications/download-manager/lib/download-format";
import {
  startDownload,
  startZipDownload,
} from "@/features/shared/applications/download-manager/lib/download-manager";
import { pendingStatus } from "@/features/shared/common/documents/lib/document-status";
import type { DocumentItem } from "@/features/shared/types/documents";
import { useDocumentsSection } from "../hooks/use-documents-section";

export default function DownloadDocumentItem({
  document,
}: {
  document: DocumentItem;
}) {
  const { isTrashed } = useDocumentsSection();
  if (isTrashed) return null;

  if (document.type === "folder") {
    return (
      <ContextMenuItem
        disabled={!document.childCount}
        onClick={() =>
          startZipDownload({
            documentIds: [document.documentId],
            name: `${document.name}.zip`,
            size: document.size,
          })
        }
      >
        Download as ZIP
      </ContextMenuItem>
    );
  }

  if (!isDownloadableFile(document)) return null;

  return (
    <ContextMenuItem
      disabled={!!pendingStatus(document)}
      onClick={() => startDownload(document)}
    >
      Download
    </ContextMenuItem>
  );
}
