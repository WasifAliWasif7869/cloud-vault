import { useRestoreDocument } from "@/features/shared/hooks/use-restore-document";
import { useTrashDocument } from "@/features/shared/hooks/use-trash-document";
import { useWindowsStore } from "@/stores/use-windows-store";
import { useHotkeys } from "@tanstack/react-hotkeys";
import { useRef } from "react";
import { toast } from "sonner";
import { FILE_HOTKEYS } from "../lib/file-hotkeys";

export function useDeleteWithUndo() {
  const { mutateAsync: trash } = useTrashDocument();
  const { mutate: restore } = useRestoreDocument();
  const lastTrashedIds = useRef<string[] | null>(null);
  const isFilesFocused = useWindowsStore(
    (state) => state.focusedId === "files",
  );

  const undoLast = () => {
    const ids = lastTrashedIds.current;
    if (!ids) return;
    lastTrashedIds.current = null;
    ids.forEach((id) => restore(id));
  };

  useHotkeys(
    FILE_HOTKEYS.undoTrash.map((hotkey) => ({ hotkey, callback: undoLast })),
    { enabled: isFilesFocused, ignoreInputs: true, conflictBehavior: "allow" },
  );

  return async (documentIds: string[]) => {
    await Promise.all(documentIds.map((id) => trash(id)));
    lastTrashedIds.current = documentIds;
    toast(
      documentIds.length > 1
        ? `${documentIds.length} items moved to trash`
        : "Moved to trash",
      { action: { label: "Undo", onClick: undoLast } },
    );
  };
}
