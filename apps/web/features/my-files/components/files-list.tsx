import {
  DocumentCount,
  DocumentIcon,
  DocumentName,
} from "@/features/shared/common/documents/components";
import { DocumentItem } from "@/features/shared/types/documents";
import { useHotkeys } from "@tanstack/react-hotkeys";
import { useState } from "react";
import { useGetColumnCount } from "../hooks/use-add-navigation-events";
import { useDocumentFilters } from "../hooks/use-documents-filters";

export default function FilesList({ files }: { files: DocumentItem[] }) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const { setParentId } = useDocumentFilters();
  const { ref, getCount } = useGetColumnCount();

  const handleLeft = () => {
    setActiveIndex((pre) => {
      const newIndex = (pre ?? 0) - 1;
      return newIndex <= 0 ? 0 : newIndex;
    });
  };
  const handleRight = () => {
    setActiveIndex((pre) => {
      const newIndex = (pre ?? 0) + 1;
      return newIndex >= files.length ? files.length - 1 : newIndex;
    });
  };
  const handleUp = () => {
    const currentColumns = getCount();
    setActiveIndex((pre) => {
      const newIndex = (pre ?? 0) - currentColumns;
      return newIndex <= 0 ? 0 : newIndex;
    });
  };
  const handleDown = () => {
    const currentColumns = getCount();
    setActiveIndex((pre) => {
      const newIndex = (pre ?? 0) + currentColumns;
      return newIndex >= files.length ? files.length - 1 : newIndex;
    });
  };

  const handleDoubleClick = (document: DocumentItem) => {
    if (document.type === "folder") {
      return setParentId(document.documentId);
    }
  };

  useHotkeys([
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
        handleDoubleClick(files[activeIndex]);
      },
    },
  ]);

  return (
    <div
      className="p-2 grid grid-cols-[repeat(auto-fill,minmax(100px,1fr))] gap-1"
      ref={(el) => {
        ref.current = el;
      }}
    >
      {files?.map((document, index) => {
        return (
          <div
            key={document._id}
            className="max-h-32 p-2 items-center h-fit overflow-hidden flex flex-col data-active:bg-primary/30 hover:bg-primary/20 cursor-pointer rounded-md gap-1"
            data-active={activeIndex === index}
            tabIndex={activeIndex === index ? 0 : undefined}
            onClick={() => {
              setActiveIndex(index);
            }}
            onDoubleClick={() => handleDoubleClick(document)}
          >
            <DocumentIcon type={document.type} mimeType={document.mimeType} />
            <DocumentName>{document.name}</DocumentName>
            {document.type === "folder" && <DocumentCount>12</DocumentCount>}
          </div>
        );
      })}
    </div>
  );
}
