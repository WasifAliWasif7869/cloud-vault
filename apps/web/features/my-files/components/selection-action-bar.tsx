import { Button } from "@/components/ui/button";
import { useDocumentSelection } from "@/stores/use-document-selection";
import { Trash2Icon, XIcon } from "lucide-react";

export default function SelectionActionBar({
  onDelete,
}: {
  onDelete: (documentIds: string[]) => void;
}) {
  const ids = useDocumentSelection((state) => state.ids);
  const clear = useDocumentSelection((state) => state.clear);

  if (ids.size < 2) return null;

  return (
    <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-full border border-border bg-surface-4 px-4 py-2 shadow-window">
      <span className="px-1 text-sm text-foreground-strong">
        {ids.size} selected
      </span>
      <Button
        size="icon-sm"
        variant="hover-destructive"
        onClick={() => onDelete(Array.from(ids))}
      >
        <Trash2Icon />
      </Button>
      <Button size="icon-sm" variant="ghost" onClick={clear}>
        <XIcon />
      </Button>
    </div>
  );
}
