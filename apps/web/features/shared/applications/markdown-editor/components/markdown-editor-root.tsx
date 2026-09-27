"use client";

import { EditorContent, EditorContext, useEditor } from "@tiptap/react";
import { PropsWithChildren, useMemo } from "react";
import { EDITOR_EXTENSIONS } from "../lib/editor-extensions";
import { useMarkdownEditor } from "../lib/markdown-editor-context";

export default function MarkdownEditorRoot({
  markdown,
  children,
}: PropsWithChildren<{ markdown: string }>) {
  const { document, editable, setDirty } = useMarkdownEditor();
  const editor = useEditor({
    extensions: EDITOR_EXTENSIONS,
    content: markdown,
    contentType: "markdown",
    editable,
    immediatelyRender: false,
    editorProps: {
      attributes: {
        "aria-label": document?.name ?? "Markdown document",
        class:
          "prose prose-invert mx-auto min-h-full max-w-3xl px-10 py-8 outline-none prose-headings:text-foreground-strong prose-a:text-primary-text",
      },
    },
    onUpdate: () => setDirty(true),
  });
  const value = useMemo(() => ({ editor }), [editor]);

  return (
    <EditorContext.Provider value={value}>
      {children}
      <EditorContent
        editor={editor}
        className="min-h-0 grow overflow-auto bg-surface-1 [&>div]:min-h-full"
      />
    </EditorContext.Provider>
  );
}
