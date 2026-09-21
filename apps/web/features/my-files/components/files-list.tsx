import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
} from "@/components/ui/context-menu";
import {
  DocumentCount,
  DocumentIcon,
  DocumentName,
} from "@/features/shared/common/documents/components";
import { DocumentItem } from "@/features/shared/types/documents";
import { formatBytes } from "@/lib/format";
import { useHotkeys } from "@tanstack/react-hotkeys";
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { useGetColumnCount } from "../hooks/use-add-navigation-events";
import { useDocumentFilters } from "../hooks/use-documents-filters";
import { useDocumentsSection } from "../hooks/use-documents-section";
import RestoreDocumentItem from "./restore-document-item";
import { useBrowserStore } from "@/stores/use-browser-store";
import { useDocumentSelection } from "@/stores/use-document-selection";
import { useWindowsStore } from "@/stores/use-windows-store";
import PNG from "@/components/icons/files-cons/png";
import ImageViewer from "@/features/shared/applications/image-viewer";
import MKV from "@/components/icons/files-cons/mkv";
import VideoPlayer from "@/features/shared/applications/video-player";

const DeleteDocumentModal = dynamic(
  () => import("@/features/shared/common/delete-document-modal"),
  { ssr: false },
);

export default function FilesList({ files }: { files: DocumentItem[] }) {
  const activeIndex = useDocumentSelection((state) => state.activeIndex);
  const setActiveIndex = useDocumentSelection((state) => state.setActiveIndex);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const openWindow = useWindowsStore((state) => state.openWindow);
  const keyboardCaptured = useBrowserStore((state) => state.keyboardCaptured);
  const { isTrashed } = useDocumentsSection();
  const { setParentId } = useDocumentFilters();
  const { ref, getCount } = useGetColumnCount();

  useEffect(() => {
    return () => setActiveIndex(null);
  }, [setActiveIndex]);

  const handleLeft = () => {
    const newIndex = (activeIndex ?? 0) - 1;
    setActiveIndex(newIndex <= 0 ? 0 : newIndex);
  };
  const handleRight = () => {
    const newIndex = activeIndex === null ? 0 : activeIndex + 1;
    setActiveIndex(newIndex >= files.length ? files.length - 1 : newIndex);
  };
  const handleUp = () => {
    const newIndex = (activeIndex ?? 0) - getCount();
    setActiveIndex(newIndex <= 0 ? 0 : newIndex);
  };
  const handleDown = () => {
    const newIndex = (activeIndex ?? 0) + getCount();
    setActiveIndex(newIndex >= files.length ? files.length - 1 : newIndex);
  };

  const handleDelete = () => {
    if (typeof activeIndex !== "number") return;
    setDeletingId(files[activeIndex].documentId);
  };

  const handleOpen = (document: DocumentItem) => {
    if (document.type === "folder") {
      if (isTrashed) return;
      return setParentId(document.documentId, document.connectorId);
    } else if (document.mimeType.startsWith("image/")) {
      openWindow({
        id: "image-viewer",
        data: document,
        meta: {
          title: document.name,
          icon: <PNG className="size-5" />,
          color: "indigo",
        },
        render: <ImageViewer document={document} />,
      });
    } else if (document.mimeType.startsWith("video/")) {
      openWindow({
        id: "video-player",
        data: document,
        meta: {
          title: document.name,
          icon: <MKV className="size-5" />,
          color: "violet",
        },
        render: <VideoPlayer document={document} />,
      });
    }
  };

  useHotkeys(
    [
      { hotkey: "ArrowLeft", callback: handleLeft },
      { hotkey: "ArrowRight", callback: handleRight },
      { hotkey: "ArrowUp", callback: handleUp },
      { hotkey: "ArrowDown", callback: handleDown },
      {
        hotkey: "Enter",
        callback: () => {
          if (typeof activeIndex !== "number") {
            console.error("select file first");
            return;
          }
          handleOpen(files[activeIndex]);
        },
      },
      {
        hotkey: "F2",
        callback: () => {
          if (typeof activeIndex === "number") setEditingIndex(activeIndex);
        },
      },
      {
        hotkey: "Delete",
        callback: handleDelete,
      },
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
        editingIndex === null && deletingId === null && !keyboardCaptured,
    },
  );

  return (
    <div
      className="grow"
      onClick={(e) => {
        const isDocument = !!(e.target as HTMLElement).closest(
          "[data-document]",
        );
        if (isDocument) return;
        setActiveIndex(null);
      }}
    >
      <div
        className="p-2 grid grid-cols-[repeat(auto-fill,minmax(100px,1fr))] gap-1 grow"
        ref={(el) => {
          ref.current = el;
        }}
      >
        {files?.map((document, index) => {
          return (
            <ContextMenu key={document._id}>
              <ContextMenuTrigger
                onContextMenu={() => {
                  setActiveIndex(index);
                }}
                className="relative"
              >
                <div
                  className="max-h-32 p-2 items-center h-fit overflow-hidden flex flex-col hover:bg-primary/20 data-active:bg-primary/30! cursor-pointer rounded-md gap-1"
                  data-active={activeIndex === index}
                  tabIndex={activeIndex === index ? 0 : undefined}
                  data-document
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveIndex(index);
                  }}
                  onDoubleClick={() => handleOpen(document)}
                >
                  <DocumentIcon document={document} />
                  <DocumentName
                    documentId={document.documentId}
                    name={document.name}
                    isEditing={editingIndex === index}
                    onStopEditing={() => setEditingIndex(null)}
                  />
                  <DocumentCount>
                    {document.type === "folder"
                      ? (document.childCount ?? 0)
                      : formatBytes(document.size)}
                  </DocumentCount>
                </div>
              </ContextMenuTrigger>
              <ContextMenuContent>
                <ContextMenuItem
                  disabled={isTrashed && document.type === "folder"}
                  onClick={() => {
                    if (document.type === "folder") {
                      handleOpen(document);
                    }
                  }}
                >
                  Open
                </ContextMenuItem>
                <RestoreDocumentItem documentId={document.documentId} />
                <ContextMenuItem onClick={() => setEditingIndex(index)}>
                  Rename
                </ContextMenuItem>
                <ContextMenuItem
                  variant="destructive"
                  onClick={() => setDeletingId(document.documentId)}
                >
                  {isTrashed ? "Delete permanently" : "Delete"}
                </ContextMenuItem>
              </ContextMenuContent>
            </ContextMenu>
          );
        })}
      </div>
      {deletingId ? (
        <DeleteDocumentModal
          documentId={deletingId}
          open={!!deletingId}
          setOpen={(value) => {
            if (!value) setDeletingId(null);
          }}
        />
      ) : null}
    </div>
  );
}
