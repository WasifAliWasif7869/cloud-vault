import { Button } from "@cloudvault/ui/components/button";
import { formatBytes } from "@/lib/format";
import { useDocumentSelection } from "@/stores/use-document-selection";
import { FolderInputIcon, Trash2Icon, XIcon } from "lucide-react";
import { useDocumentsSection } from "../hooks/use-documents-section";
import { useGetDocuments } from "../hooks/use-get-documents";
import { useSelectionLocation } from "../hooks/use-selection-location";
import DownloadSelectionButtons from "./download-selection-buttons";
import Hint from "@/components/shared/hint";

export default function SelectionActionBar({
  onDelete,
  onMove,
}: {
  onDelete: (documentIds: string[]) => void;
  onMove: (documentIds: string[]) => void;
}) {
  const { isTrashed } = useDocumentsSection();
  const location = useSelectionLocation();
  const { data } = useGetDocuments();
  const ids = useDocumentSelection((state) => state.byLocation[location]?.ids);
  const clear = useDocumentSelection((state) => state.clear);
  const selectedFiles = (data?.data.files ?? []).filter((file) =>
    ids?.has(file.documentId),
  );
  const selectedIds = selectedFiles.map((file) => file.documentId);
  const totalSize = selectedFiles.reduce((sum, file) => sum + file.size, 0);

  if (selectedIds.length < 2) return null;

  return (
    <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-full border border-border bg-surface-4 px-4 py-2 shadow-window">
      <span className="px-1 text-sm text-foreground-strong">
        {selectedIds.length} selected
        <span className="text-muted-foreground tabular-nums">
          {" · "}
          {formatBytes(totalSize)}
        </span>
      </span>
      <DownloadSelectionButtons documents={selectedFiles} />
      {!isTrashed && (
        <Hint label="Move to another folder">
          <Button
            size="icon-sm"
            variant="ghost"
            onClick={() => onMove(selectedIds)}
            aria-label="Move selected"
          >
            <FolderInputIcon />
          </Button>
        </Hint>
      )}
      <Hint
        label={
          isTrashed
            ? "Delete selected items permanently"
            : "Move selected items to trash"
        }
      >
        <Button
          size="icon-sm"
          variant="hover-destructive"
          onClick={() => onDelete(selectedIds)}
          aria-label={
            isTrashed ? "Delete selected permanently" : "Delete selected"
          }
        >
          <Trash2Icon />
        </Button>
      </Hint>
      <Hint label="Clear selection">
        <Button
          size="icon-sm"
          variant="ghost"
          onClick={() => clear(location)}
          aria-label="Clear selection"
        >
          <XIcon />
        </Button>
      </Hint>
    </div>
  );
}
