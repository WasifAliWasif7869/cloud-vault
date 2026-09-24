import { DocumentItem } from "@/features/shared/types/documents";
import { useHotkeys } from "@tanstack/react-hotkeys";
import dynamic from "next/dynamic";
import { useMemo, useState } from "react";
import { useGetColumnCount } from "../hooks/use-add-navigation-events";
import { useDeleteWithUndo } from "../hooks/use-delete-with-undo";
import { useDocumentsSection } from "../hooks/use-documents-section";
import { useOpenDocument } from "../hooks/use-open-document";
import { useBrowserStore } from "@/stores/use-browser-store";
import { useDocumentSelection } from "@/stores/use-document-selection";
import FileTile from "./file-tile";
import SelectionActionBar from "./selection-action-bar";

const DeleteDocumentModal = dynamic(
  () => import("@/features/shared/common/delete-document-modal"),
  { ssr: false },
);

export default function FilesList({ files }: { files: DocumentItem[] }) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deletingIds, setDeletingIds] = useState<string[] | null>(null);
  const keyboardCaptured = useBrowserStore((state) => state.keyboardCaptured);
  const openDocument = useOpenDocument();
  const { isTrashed } = useDocumentsSection();
  const deleteWithUndo = useDeleteWithUndo();
  const { ref, getCount } = useGetColumnCount();

  const requestDelete = (documentIds: string[]) => {
    if (isTrashed) setDeletingIds(documentIds);
    else deleteWithUndo(documentIds);
  };

  const orderedIds = useMemo(
    () => files.map((document) => document.documentId),
    [files],
  );

  const moveCursor = (offset: number) => {
    const { cursorId, selectOnly } = useDocumentSelection.getState();
    const currentIndex = cursorId ? orderedIds.indexOf(cursorId) : -1;
    const nextIndex = Math.min(
      Math.max((currentIndex === -1 ? 0 : currentIndex) + offset, 0),
      orderedIds.length - 1,
    );
    const nextId = orderedIds[nextIndex];
    if (nextId) selectOnly(nextId);
  };

  const handleDelete = () => {
    const { ids, cursorId } = useDocumentSelection.getState();
    if (ids.size > 0) requestDelete(Array.from(ids));
    else if (cursorId) requestDelete([cursorId]);
  };

  useHotkeys(
    [
      { hotkey: "ArrowLeft", callback: () => moveCursor(-1) },
      { hotkey: "ArrowRight", callback: () => moveCursor(1) },
      { hotkey: "ArrowUp", callback: () => moveCursor(-getCount()) },
      { hotkey: "ArrowDown", callback: () => moveCursor(getCount()) },
      {
        hotkey: "Enter",
        callback: () => {
          const { cursorId } = useDocumentSelection.getState();
          const document = files.find((f) => f.documentId === cursorId);
          if (document) openDocument(document);
        },
      },
      {
        hotkey: "Space",
        callback: (e) => {
          e.preventDefault();
          const { cursorId } = useDocumentSelection.getState();
          const document = files.find((f) => f.documentId === cursorId);
          if (document) openDocument(document);
        },
      },
      {
        hotkey: "F2",
        callback: () => {
          const { cursorId } = useDocumentSelection.getState();
          if (cursorId) setEditingId(cursorId);
        },
      },
      {
        hotkey: "Mod+A",
        callback: (e) => {
          e.preventDefault();
          useDocumentSelection.getState().selectAll(orderedIds);
        },
      },
      { hotkey: "Delete", callback: handleDelete },
      {
        hotkey: "Backspace",
        callback: handleDelete,
        options: { conflictBehavior: "allow" },
      },
    ],
    // Disable navigation/open shortcuts while renaming so keystrokes go to the
    // editable name instead of moving the selection.
    {
      enabled:
        editingId === null && deletingIds === null && !keyboardCaptured,
    },
  );

  return (
    <div
      className="relative grow"
      onClick={(e) => {
        const isDocument = !!(e.target as HTMLElement).closest(
          "[data-document]",
        );
        if (isDocument) return;
        useDocumentSelection.getState().clear();
      }}
    >
      <div
        className="p-2 grid grid-cols-[repeat(auto-fill,minmax(100px,1fr))] gap-1 grow"
        ref={(el) => {
          ref.current = el;
        }}
      >
        {files?.map((document) => (
          <FileTile
            key={document._id}
            document={document}
            orderedIds={orderedIds}
            isEditing={editingId === document.documentId}
            onStartEditing={() => setEditingId(document.documentId)}
            onStopEditing={() => setEditingId(null)}
            onDelete={() => requestDelete([document.documentId])}
          />
        ))}
      </div>
      <SelectionActionBar onDelete={requestDelete} />
      {deletingIds ? (
        <DeleteDocumentModal
          documentId={deletingIds}
          open={!!deletingIds}
          setOpen={(value) => {
            if (!value) setDeletingIds(null);
          }}
        />
      ) : null}
    </div>
  );
}
