"use client";

import { Button } from "@/components/ui/button";
import { useCurrentEditor, useEditorState } from "@tiptap/react";
import { FormatAction } from "../lib/format-actions";
import { useMarkdownEditor } from "../lib/markdown-editor-context";
import Hint from "@/components/shared/hint";

export default function FormatButton({ action }: { action: FormatAction }) {
  const { editable } = useMarkdownEditor();
  const { editor } = useCurrentEditor();
  const state = useEditorState({
    editor,
    selector: ({ editor: current }) =>
      current
        ? {
            active: action.isActive?.(current) ?? false,
            enabled: action.canRun?.(current) ?? true,
          }
        : { active: false, enabled: false },
  });
  if (!editable || !editor || !state) return null;

  return (
    <Hint label={action.label}>
      <Button
        size="icon-sm"
        variant="ghost"
        aria-label={action.label}
        aria-pressed={action.isActive ? state.active : undefined}
        data-active={state.active || undefined}
        disabled={!state.enabled}
        onClick={() => action.run(editor)}
        className="data-active:bg-accent data-active:text-foreground-strong"
      >
        <action.Icon />
      </Button>
    </Hint>
  );
}
