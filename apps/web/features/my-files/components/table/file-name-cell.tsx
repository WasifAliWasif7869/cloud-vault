import {
  DocumentCount,
  DocumentIcon,
  DocumentName,
  DocumentStatusBadge,
} from "@/features/shared/common/documents/components";
import OfflineBadge from "@/features/offline-files/components/offline-badge";
import { DocumentItem } from "@/features/shared/types/documents";

export default function FileNameCell({
  document,
  isEditing,
  onStopEditing,
}: {
  document: DocumentItem;
  isEditing: boolean;
  onStopEditing: () => void;
}) {
  return (
    <div className="flex min-w-0 items-center gap-2">
      <DocumentIcon document={document} className="size-6 shrink-0" />
      <DocumentName
        documentId={document.documentId}
        name={document.name}
        isEditing={isEditing}
        onStopEditing={onStopEditing}
        className="min-w-0 text-left"
      />
      <DocumentStatusBadge document={document} />
      <OfflineBadge documentId={document.documentId} className="shrink-0" />
      {document.type === "folder" && (
        <DocumentCount>{document.childCount ?? 0}</DocumentCount>
      )}
    </div>
  );
}
