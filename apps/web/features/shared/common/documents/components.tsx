import FolderIcon from "@/components/icons/folder-icon";
import { KeyboardEvent, PropsWithChildren } from "react";
import { customExtensions } from "./file-type-icon/custom-extensions";
import mime from "mime-types";
import { iconMap } from "./file-type-icon/iconsMap";
import Empty from "@/components/icons/files-cons/empty";
import { useRenameDocument } from "@/features/shared/hooks/use-rename-document";
import { DocumentItem } from "../../types/documents";
import { Image } from "@/components/shared/image";

// A "normal" character is a letter, number, punctuation or space — i.e. valid
// to type into a name. Control keys (Backspace, arrows, etc.) report a multi-
// character `key` and are left alone.
const PRINTABLE = /^[\p{L}\p{N}\p{P}\p{Zs}]$/u;

export const DocumentName = ({
  documentId,
  name,
  isEditing,
  onStopEditing,
}: {
  documentId: string;
  name: string;
  isEditing: boolean;
  onStopEditing: () => void;
}) => {
  const { mutate: rename } = useRenameDocument();

  // Focus and select the text the moment the span becomes editable. The
  // activeElement guard keeps re-renders from resetting the caret mid-edit.
  const focusOnEdit = (node: HTMLSpanElement | null) => {
    if (!node || !isEditing || document.activeElement === node) return;
    node.focus();
    const selection = window.getSelection();
    const range = document.createRange();
    range.selectNodeContents(node);
    selection?.removeAllRanges();
    selection?.addRange(range);
  };

  const commit = (node: HTMLSpanElement) => {
    const next = (node.textContent ?? "").trim();
    // Never persist an empty name; revert when blank or unchanged.
    if (!next || next === name) node.textContent = name;
    else rename({ documentId, name: next });
    onStopEditing();
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLSpanElement>) => {
    if (!isEditing) return;

    if (e.key === "Enter") {
      e.preventDefault();
      // Keep Enter from reaching the global "Enter opens folder" hotkey
      // (a document-level listener) — while editing it must only rename.
      e.nativeEvent.stopImmediatePropagation();
      e.currentTarget.blur(); // commits via onBlur
      return;
    }
    if (e.key === "Escape") {
      e.preventDefault();
      e.nativeEvent.stopImmediatePropagation();
      e.currentTarget.textContent = name; // revert, then exit on blur
      e.currentTarget.blur();
      return;
    }

    // Block single-character keys that aren't a normal letter/number/character.
    // Shortcuts (Ctrl/Cmd/Alt) and control keys are allowed through.
    const isShortcut = e.ctrlKey || e.metaKey || e.altKey;
    if (e.key.length === 1 && !isShortcut && !PRINTABLE.test(e.key)) {
      e.preventDefault();
    }
  };

  return (
    <span
      ref={focusOnEdit}
      data-editing={isEditing || undefined}
      contentEditable={isEditing}
      suppressContentEditableWarning
      className="text-xs line-clamp-2 text-center select-none"
      onKeyDown={handleKeyDown}
      onBlur={(e) => {
        if (isEditing) commit(e.currentTarget);
      }}
    >
      {name}
    </span>
  );
};
export const DocumentCount = ({ children }: PropsWithChildren) => {
  return (
    <span className="text-xs text-muted-foreground select-none">
      {children}
    </span>
  );
};

export const DocumentIcon = ({ document }: { document: DocumentItem }) => {
  if (document.thumbnail) {
    return (
      <Image
        src={document.thumbnail}
        alt={document.name}
        width={60}
        height={60}
        unoptimized={document.integrationId === "GoogleDrive"}
        className="size-15 object-cover rounded-md"
      />
    );
  }
  if (document.type === "folder") {
    return <FolderIcon className="size-15" />;
  }
  const mapKey =
    customExtensions[document.mimeType] ?? mime.extension(document.mimeType);
  const IconFile = iconMap[mapKey] || Empty;
  return <IconFile className="size-15" />;
};
