"use client";

import { EDITOR_EXTENSIONS } from "@/features/shared/applications/markdown-editor/lib/editor-extensions";
import { EditorContent, useEditor } from "@tiptap/react";

export default function MarkdownContent({ markdown }: { markdown: string }) {
  const editor = useEditor({
    extensions: EDITOR_EXTENSIONS,
    content: markdown,
    contentType: "markdown",
    editable: false,
    immediatelyRender: false,
    editorProps: {
      attributes: {
        class:
          "prose prose-sm prose-invert max-w-none outline-none prose-headings:text-foreground-strong prose-a:text-primary-text prose-pre:bg-surface-1 prose-pre:border prose-pre:border-border",
      },
    },
  });

  if (!editor) {
    return (
      <p className="text-sm whitespace-pre-wrap wrap-anywhere text-foreground">
        {markdown}
      </p>
    );
  }

  return <EditorContent editor={editor} className="min-w-0 text-sm" />;
}
