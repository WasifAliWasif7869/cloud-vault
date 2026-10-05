"use client";

import { PropsWithChildren } from "react";
import { DocumentItem } from "../../../types/documents";
import { MarkdownEditorContext } from "../lib/markdown-editor-context";

export default function MarkdownEditorProvider({
  document,
  children,
}: PropsWithChildren<{ document: DocumentItem }>) {
  return (
    <MarkdownEditorContext.Provider value={{ document }}>
      <div className="flex min-h-0 grow flex-col">{children}</div>
    </MarkdownEditorContext.Provider>
  );
}
