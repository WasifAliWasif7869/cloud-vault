import { Button } from "@/components/ui/button";
import { useDocumentSelection } from "@/stores/use-document-selection";
import { Trash2Icon, XIcon } from "lucide-react";
import { useGetDocuments } from "../hooks/use-get-documents";
import { useSelectionLocation } from "../hooks/use-selection-location";

export default function SelectionActionBar({
  onDelete,
}: {
  onDelete: (documentIds: string[]) => void;
}) {
  const location = useSelectionLocation();
  const { data } = useGetDocuments();
  const ids = useDocumentSelection((state) => state.byLocation[location]?.ids);
  const clear = useDocumentSelection((state) => state.clear);
  const selectedIds = (data?.data.files ?? [])
    .map((file) => file.documentId)
    .filter((id) => ids?.has(id));

  if (selectedIds.length < 2) return null;

  return (
    <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-full border border-border bg-surface-4 px-4 py-2 shadow-window">
      <span className="px-1 text-sm text-foreground-strong">
        {selectedIds.length} selected
      </span>
      <Button
        size="icon-sm"
        variant="hover-destructive"
        onClick={() => onDelete(selectedIds)}
        aria-label="Delete selected"
      >
        <Trash2Icon />
      </Button>
      <Button
        size="icon-sm"
        variant="ghost"
        onClick={() => clear(location)}
        aria-label="Clear selection"
      >
        <XIcon />
      </Button>
    </div>
  );
}
