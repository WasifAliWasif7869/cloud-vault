import { ContextMenuItem } from "@cloudvault/ui/components/context-menu";
import { useRestoreDocument } from "@/features/shared/hooks/use-restore-document";
import { useDocumentsSection } from "../hooks/use-documents-section";

export default function RestoreDocumentItem({
  documentId,
}: {
  documentId: string;
}) {
  const { isTrashed } = useDocumentsSection();
  const { mutate, isPending } = useRestoreDocument();

  if (!isTrashed) return null;

  return (
    <ContextMenuItem disabled={isPending} onClick={() => mutate(documentId)}>
      Restore
    </ContextMenuItem>
  );
}
