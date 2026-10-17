import FolderIcon from "@/components/icons/folder-icon";
import { Image } from "@/components/shared/image";
import { Badge } from "@/components/ui/badge";
import { useRenameDocument } from "@/features/shared/hooks/use-rename-document";
import { cn } from "@/lib/utils";
import { Loader2, TriangleAlert, CloudOff } from "lucide-react";
import mime from "mime-types";
import { KeyboardEvent, PropsWithChildren } from "react";
import { DocumentItem } from "../../types/documents";
import {
  DOCUMENT_STATUS,
  pendingStatus,
  statusLabel,
} from "./lib/document-status";
import { customExtensions } from "./file-type-icon/custom-extensions";
import {
  fallbackIcon,
  fallbackTone,
  fileToneMap,
  iconMap,
} from "./file-type-icon/iconsMap";

// A "normal" character is a letter, number, punctuation or space — i.e. valid
// to type into a name. Control keys (Backspace, arrows, etc.) report a multi-
// character `key` and are left alone.
const PRINTABLE = /^[\p{L}\p{N}\p{P}\p{Zs}]$/u;

export const DocumentName = ({
  documentId,
  name,
  isEditing,
  onStopEditing,
  className,
}: {
  documentId: string;
  name: string;
  isEditing: boolean;
  onStopEditing: () => void;
  className?: string;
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
      className={cn(
        "text-xs line-clamp-2 text-center wrap-anywhere not-data-editing:select-none data-editing:line-clamp-none data-editing:cursor-text data-editing:rounded-sm data-editing:bg-surface-1 data-editing:px-1 data-editing:ring-2 data-editing:ring-ring data-editing:outline-none",
        className,
      )}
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
    <span
      title={typeof children === "string" ? children : undefined}
      className="max-w-full truncate text-xs text-muted-foreground tabular-nums select-none"
    >
      {children}
    </span>
  );
};

export const DocumentIcon = ({
  document,
  className = "size-15",
}: {
  document: DocumentItem;
  className?: string;
}) => {
  if (document.type === "folder") {
    return <FolderIcon className={className} />;
  }

  const mapKey =
    customExtensions[document.mimeType] || mime.extension(document.mimeType);
  const key = typeof mapKey === "string" ? mapKey : "";
  const IconFile = iconMap[key];
  const FallbackIcon = fallbackIcon;
  const tone = fileToneMap[key] ?? fallbackTone;
  const icon = IconFile ? (
    <IconFile className={cn(className, tone)} />
  ) : (
    <FallbackIcon
      label={key || document.fileExtension?.replace(/^\./, "")}
      className={cn(className, tone)}
    />
  );
  const status = pendingStatus(document);

  if (!document.thumbnail) {
    if (!status) return icon;
    return (
      <div className={cn("relative grid place-items-center", className)}>
        {icon}
        <DocumentStatusOverlay status={status} progress={document.progress} />
      </div>
    );
  }

  return (
    <div
      className={cn(
        "relative grid place-items-center overflow-hidden rounded-md bg-muted",
        className,
      )}
    >
      <Image
        src={document.thumbnail}
        alt={document.name}
        width={60}
        height={60}
        unoptimized={document.source === "GoogleDrive"}
        className={cn("rounded-md object-contain", className)}
      >
        {icon}
      </Image>
      {status && (
        <DocumentStatusOverlay status={status} progress={document.progress} />
      )}
    </div>
  );
};

const DocumentStatusOverlay = ({
  status,
  progress,
}: {
  status: NonNullable<ReturnType<typeof pendingStatus>>;
  progress?: number;
}) => {
  const label = statusLabel(status, progress);
  return (
    <div
      className="@container absolute inset-0 grid place-items-center rounded-md bg-surface-0/60 data-failed:bg-destructive/25"
      data-failed={status === "failed" || undefined}
      role="status"
      aria-label={label}
      title={label}
    >
      {status === "processing" || status === "syncing" ? (
        <>
          <Loader2 className="size-1/3 min-h-3 min-w-3 animate-spin text-info-text" />
          {progress !== undefined && (
            <span className="absolute inset-x-0 bottom-1 hidden text-center text-[10px] font-medium tabular-nums text-info-text @min-[3rem]:block">
              {progress}%
            </span>
          )}
        </>
      ) : status === "unsupported" ? (
        <CloudOff className="size-1/3 min-h-3 min-w-3 text-muted-foreground" />
      ) : (
        <TriangleAlert className="size-1/3 min-h-3 min-w-3 text-destructive-text" />
      )}
    </div>
  );
};

export const DocumentStatusBadge = ({
  document,
}: {
  document: DocumentItem;
}) => {
  const status = pendingStatus(document);
  if (!status) return null;
  const config = DOCUMENT_STATUS[status];
  return (
    <Badge variant={config.badge}>
      <span
        className="size-1.5 rounded-full bg-current data-processing:animate-pulse"
        data-processing={
          status === "processing" || status === "syncing" || undefined
        }
      />
      {statusLabel(status, document.progress)}
    </Badge>
  );
};
