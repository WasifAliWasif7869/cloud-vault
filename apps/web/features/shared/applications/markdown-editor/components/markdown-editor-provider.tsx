"use client";

import { PropsWithChildren, useRef, useState } from "react";
import { DocumentItem } from "../../../types/documents";
import { MarkdownEditorContext } from "../lib/markdown-editor-context";

export default function MarkdownEditorProvider({
  document,
  children,
}: PropsWithChildren<{ document: DocumentItem }>) {
  const [dirty, setDirty] = useState(false);
  const surfaceRef = useRef<HTMLDivElement>(null);

  return (
    <MarkdownEditorContext.Provider
      value={{
        document,
        editable: document.source === "uploaded",
        dirty,
        setDirty,
        surfaceRef,
      }}
    >
      <div ref={surfaceRef} className="flex min-h-0 grow flex-col">
        {children}
      </div>
    </MarkdownEditorContext.Provider>
  );
}
