import {
  DocumentIcon,
  DocumentStatusBadge,
} from "@/features/shared/common/documents/components";
import { formatDate } from "@/lib/date";
import { formatBytes } from "@/lib/format";
import type { OfflineFile } from "@/stores/use-offline-files";
import type { PropsWithChildren } from "react";
import { useOpenDocument } from "@/features/my-files/hooks/use-open-document";
import OfflineBadge from "./offline-badge";

export default function OfflineFileRow({
  file,
  children,
}: PropsWithChildren<{ file: OfflineFile }>) {
  const openDocument = useOpenDocument();
  const { document } = file;

  return (
    <li
      className="flex items-center gap-3 px-4 py-2.5 transition-colors duration-(--duration-fast) hover:bg-primary/15"
      onDoubleClick={() => openDocument(document)}
    >
      <DocumentIcon document={document} className="size-9 shrink-0" />
      <div className="flex min-w-0 grow flex-col">
        <div className="flex min-w-0 items-center gap-2">
          <span
            title={document.name}
            className="truncate text-sm text-foreground-strong"
          >
            {document.name}
          </span>
          <DocumentStatusBadge document={document} />
          <OfflineBadge documentId={document.documentId} className="shrink-0" />
        </div>
        <span className="text-xs text-muted-foreground tabular-nums">
          {formatBytes(file.bytes)} · Saved{" "}
          {formatDate(file.savedAt, "MMM d, yyyy, h:mm a")}
        </span>
      </div>
      {children}
    </li>
  );
}
