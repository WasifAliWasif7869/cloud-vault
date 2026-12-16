import { ContextMenuItem } from "@cloudvault/ui/components/context-menu";
import { pendingStatus } from "@/features/shared/common/documents/lib/document-status";
import type { DocumentItem } from "@/features/shared/types/documents";
import { useOpenDocument } from "../hooks/use-open-document";
import { documentAppOf } from "../lib/document-windows";

export default function OpenInNewWindowItem({
  document,
}: {
  document: DocumentItem;
}) {
  const openDocument = useOpenDocument();

  if (!documentAppOf(document)) return null;

  return (
    <ContextMenuItem
      disabled={!!pendingStatus(document)}
      onClick={() => openDocument(document, { newWindow: true })}
    >
      Open in new window
    </ContextMenuItem>
  );
}
