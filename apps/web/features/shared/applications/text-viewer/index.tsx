"use client";

import { mediaCredentials } from "@/lib/media-cdn";
import { useQuery } from "@tanstack/react-query";
import { DocumentItem } from "../../types/documents";

export default function TextViewer({ document }: { document: DocumentItem }) {
  const { data, isPending, isError } = useQuery({
    queryKey: ["document-text", document.documentId],
    queryFn: () =>
      fetch(document.fileUri!, {
        credentials: mediaCredentials(document.fileUri),
      }).then((res) => res.text()),
  });

  if (isPending) {
    return (
      <div className="grow flex items-center justify-center">
        <p className="text-sm text-muted-foreground">Loading…</p>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="grow flex items-center justify-center">
        <p className="text-sm text-muted-foreground">
          Couldn&apos;t load {document.name}.
        </p>
      </div>
    );
  }

  return (
    <div className="grow overflow-auto p-4">
      <pre className="whitespace-pre-wrap break-words text-sm text-foreground-strong font-mono">
        {data}
      </pre>
    </div>
  );
}
