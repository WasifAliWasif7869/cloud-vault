"use client";

import EmptyState from "@/components/shared/empty-state";
import Loader from "@/components/shared/loader";
import { MAX_PREVIEW_BYTES } from "@/features/shared/common/documents/lib/document-kind";
import { formatBytes } from "@/lib/format";
import { FileTextIcon } from "lucide-react";
import { DocumentItem } from "../../../types/documents";
import { useWordHtml } from "../hooks/use-word-html";

export default function WordPage({ document }: { document: DocumentItem }) {
  const { data, isPending, isError } = useWordHtml(document);

  if (document.size > MAX_PREVIEW_BYTES) {
    return (
      <EmptyState
        className="grow p-8"
        icon={<FileTextIcon />}
        title="Too large to preview"
        description={`Documents over ${formatBytes(MAX_PREVIEW_BYTES)} can't be opened here. Download it to view.`}
      />
    );
  }

  if (isPending) return <Loader size="lg" />;

  if (isError) {
    return (
      <EmptyState
        className="grow p-8"
        tone="destructive"
        icon={<FileTextIcon />}
        title={`Couldn't open ${document.name}`}
        description="The file may be damaged or in an unsupported format."
      />
    );
  }

  return (
    <div className="min-h-0 grow overflow-auto bg-surface-0 p-6">
      <article
        aria-label={document.name}
        className="prose prose-invert mx-auto max-w-204 rounded-lg bg-surface-2 px-16 py-14 shadow-lg ring-1 ring-border prose-headings:text-foreground-strong prose-a:text-primary-text"
        dangerouslySetInnerHTML={{ __html: data }}
      />
    </div>
  );
}
