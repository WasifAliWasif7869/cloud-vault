"use client";

import { useOpenDocument } from "@/features/my-files/hooks/use-open-document";
import { DocumentIcon } from "@/features/shared/common/documents/components";
import { documentKindLabel } from "@/features/shared/common/documents/lib/document-kind";
import type { DocumentItem } from "@/features/shared/types/documents";
import { formatBytes } from "@/lib/format";

export default function FileResultRow({
  document,
}: {
  document: DocumentItem;
}) {
  const openDocument = useOpenDocument();

  return (
    <li>
      <button
        type="button"
        aria-label={`Open ${document.name}`}
        className="flex w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-left transition-colors duration-(--duration-fast) ease-out-quad hover:bg-primary/10 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
        onClick={() => openDocument(document)}
      >
        <DocumentIcon document={document} className="size-9" />
        <span className="flex min-w-0 flex-col gap-0.5">
          <span
            className="truncate text-sm font-medium text-foreground-strong"
            title={document.name}
          >
            {document.name}
          </span>
          <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <span>{documentKindLabel(document)}</span>
            <span aria-hidden>·</span>
            <span className="tabular-nums">{formatBytes(document.size)}</span>
          </span>
        </span>
      </button>
    </li>
  );
}
