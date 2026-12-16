import { ContextMenuItem } from "@cloudvault/ui/components/context-menu";
import { pendingStatus } from "@/features/shared/common/documents/lib/document-status";
import type { DocumentItem } from "@/features/shared/types/documents";
import { useDocumentsSection } from "../hooks/use-documents-section";
import { useOpenDocument } from "../hooks/use-open-document";

export default function OpenDocumentItem({
  document,
}: {
  document: DocumentItem;
}) {
  const { isTrashed } = useDocumentsSection();
  const openDocument = useOpenDocument();

  return (
    <ContextMenuItem
      disabled={
        (isTrashed && document.type === "folder") || !!pendingStatus(document)
      }
      onClick={() => openDocument(document)}
    >
      Open
    </ContextMenuItem>
  );
}
