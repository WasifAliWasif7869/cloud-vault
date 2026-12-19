import { ContextMenuItem } from "@cloudvault/ui/components/context-menu";
import type { DocumentItem } from "@/features/shared/types/documents";
import { useOfflineFiles } from "@/stores/use-offline-files";
import {
  canSaveOffline,
  removeOfflineFile,
  saveFileOffline,
} from "../lib/offline-files";
import { savePercent } from "../lib/offline-format";

export default function OfflineDocumentItem({
  document,
}: {
  document: DocumentItem;
}) {
  const isSaved = useOfflineFiles(
    (state) => !!state.files[document.documentId],
  );
  const progress = useOfflineFiles(
    (state) => state.saving[document.documentId],
  );

  if (progress) {
    return (
      <ContextMenuItem onClick={() => removeOfflineFile(document.documentId)}>
        Cancel saving offline ({savePercent(progress)}%)
      </ContextMenuItem>
    );
  }

  if (isSaved) {
    return (
      <ContextMenuItem onClick={() => removeOfflineFile(document.documentId)}>
        Remove offline copy
      </ContextMenuItem>
    );
  }

  if (!canSaveOffline(document)) return null;

  return (
    <ContextMenuItem onClick={() => saveFileOffline(document)}>
      Make available offline
    </ContextMenuItem>
  );
}
