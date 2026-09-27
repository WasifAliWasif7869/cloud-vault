import { DocumentItem } from "@/features/shared/types/documents";
import dynamic from "next/dynamic";
import { useMemo, useRef, useState } from "react";
import { useGetColumnCount } from "../hooks/use-add-navigation-events";
import { useDeleteWithUndo } from "../hooks/use-delete-with-undo";
import { useDocumentsSection } from "../hooks/use-documents-section";
import { useFilesKeyboard } from "../hooks/use-files-keyboard";
import { useMarqueeSelection } from "../hooks/use-marquee-selection";
import { useMoveRequest } from "../hooks/use-move-request";
import FileTile from "./file-tile";
import SelectionActionBar from "./selection-action-bar";
import SelectionMarquee from "./selection-marquee";

const MoveDocumentsModal = dynamic(
  () => import("@/features/shared/common/move-documents-modal"),
  { ssr: false },
);

const DeleteDocumentModal = dynamic(
  () => import("@/features/shared/common/delete-document-modal"),
  { ssr: false },
);

export default function FilesList({ files }: { files: DocumentItem[] }) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deletingIds, setDeletingIds] = useState<string[] | null>(null);
  const { isTrashed } = useDocumentsSection();
  const deleteWithUndo = useDeleteWithUndo();
  const { ref, getCount } = useGetColumnCount();
  const containerRef = useRef<HTMLDivElement>(null);
  const marquee = useMarqueeSelection();
  const { movingIds, requestMove, closeMove } = useMoveRequest();

  const requestDelete = (documentIds: string[]) => {
    if (isTrashed) setDeletingIds(documentIds);
    else deleteWithUndo(documentIds);
  };

  const orderedIds = useMemo(
    () => files.map((document) => document.documentId),
    [files],
  );

  useFilesKeyboard({
    files,
    containerRef,
    getColumnCount: getCount,
    // Disable navigation/open shortcuts while renaming so keystrokes go to the
    // editable name instead of moving the selection.
    enabled: editingId === null && deletingIds === null && movingIds === null,
    onStartEditing: setEditingId,
    onDelete: requestDelete,
    onPermanentDelete: setDeletingIds,
  });

  return (
    <div className="relative flex min-h-0 grow flex-col">
      <div
        ref={containerRef}
        className="relative grow overflow-auto"
        {...marquee.handlers}
      >
        <div
          className="p-2 grid grid-cols-[repeat(auto-fill,minmax(100px,1fr))] gap-1"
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
              onMove={() => requestMove([document.documentId])}
            />
          ))}
        </div>
        <SelectionMarquee rect={marquee.rect} />
      </div>
      <SelectionActionBar onDelete={requestDelete} onMove={requestMove} />
      {movingIds ? (
        <MoveDocumentsModal
          documentIds={movingIds}
          open={!!movingIds}
          setOpen={(value) => {
            if (!value) closeMove();
          }}
        />
      ) : null}
      {deletingIds ? (
        <DeleteDocumentModal
          documentId={deletingIds}
          permanent
          open={!!deletingIds}
          setOpen={(value) => {
            if (!value) setDeletingIds(null);
          }}
        />
      ) : null}
    </div>
  );
}
