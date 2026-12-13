"use client";

import { DocumentIcon } from "@/features/shared/common/documents/components";
import { documentKindLabel } from "@/features/shared/common/documents/lib/document-kind";
import { useOpenDocument } from "@/features/my-files/hooks/use-open-document";
import { formatBytes } from "@/lib/format";
import { FolderIcon } from "lucide-react";
import type { PropsWithChildren } from "react";
import type { SearchResult } from "../lib/smart-search";
import RelevanceMeter from "./relevance-meter";

export default function ResultRow({
  result,
  children,
}: PropsWithChildren<{ result: SearchResult }>) {
  const openDocument = useOpenDocument();

  return (
    <li>
      <div
        role="button"
        tabIndex={0}
        aria-label={`Open ${result.name}`}
        className="flex cursor-pointer items-start gap-3 px-4 py-3 transition-colors duration-(--duration-fast) ease-out-quad hover:bg-primary/10 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
        onClick={() => openDocument(result)}
        onKeyDown={(event) => {
          if (event.key !== "Enter" && event.key !== " ") return;
          event.preventDefault();
          openDocument(result);
        }}
      >
        <DocumentIcon document={result} className="size-12" />
        <div className="flex min-w-0 grow flex-col gap-2">
          <div className="flex min-w-0 flex-col gap-0.5">
            <span
              className="truncate text-sm font-medium text-foreground-strong"
              title={result.name}
            >
              {result.name}
            </span>
            <span className="flex min-w-0 items-center gap-1.5 text-xs text-muted-foreground">
              <span className="shrink-0">{documentKindLabel(result)}</span>
              <span aria-hidden>·</span>
              <span className="shrink-0 tabular-nums">
                {formatBytes(result.size)}
              </span>
              {result.folder?.name ? (
                <>
                  <span aria-hidden>·</span>
                  <FolderIcon className="size-3 shrink-0" />
                  <span className="truncate">{result.folder.name}</span>
                </>
              ) : null}
            </span>
          </div>
          <ul className="flex flex-col gap-1.5">{children}</ul>
        </div>
        <RelevanceMeter relevance={result.relevance} />
      </div>
    </li>
  );
}
