import { useRestoreDocument } from "@/features/shared/hooks/use-restore-document";
import { useTrashDocument } from "@/features/shared/hooks/use-trash-document";
import { useActivitiesOverlay } from "@/stores/use-activities-overlay";
import { useBrowserStore } from "@/stores/use-browser-store";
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
  const keyboardCaptured = useBrowserStore((state) => state.keyboardCaptured);
  const activitiesOpen = useActivitiesOverlay((state) => state.open);

  const undoLast = () => {
    const ids = lastTrashedIds.current;
    if (!ids) return;
    lastTrashedIds.current = null;
    ids.forEach((id) => restore(id));
  };

  const expireUndo = (ids: string[]) => {
    if (lastTrashedIds.current === ids) lastTrashedIds.current = null;
  };

  useHotkeys(
    FILE_HOTKEYS.undoTrash.map((hotkey) => ({
      hotkey,
      callback: (event: KeyboardEvent) => {
        if (!lastTrashedIds.current) return;
        event.preventDefault();
        undoLast();
      },
    })),
    {
      enabled: isFilesFocused && !keyboardCaptured && !activitiesOpen,
      ignoreInputs: true,
      preventDefault: false,
      conflictBehavior: "allow",
    },
  );

  return async (documentIds: string[]) => {
    await Promise.all(documentIds.map((id) => trash(id)));
    lastTrashedIds.current = documentIds;
    toast(
      documentIds.length > 1
        ? `${documentIds.length} items moved to trash`
        : "Moved to trash",
      {
        action: { label: "Undo", onClick: undoLast },
        onDismiss: () => expireUndo(documentIds),
        onAutoClose: () => expireUndo(documentIds),
      },
    );
  };
}
