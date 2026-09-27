"use client";

import { Button } from "@/components/ui/button";
import { useHotkey } from "@tanstack/react-hotkeys";
import { useCurrentEditor } from "@tiptap/react";
import { Loader2, SaveIcon } from "lucide-react";
import { useSaveMarkdown } from "../hooks/use-save-markdown";
import { useMarkdownEditor } from "../lib/markdown-editor-context";

export default function SaveButton() {
  const { document, editable, dirty, setDirty, surfaceRef } =
    useMarkdownEditor();
  const { editor } = useCurrentEditor();
  const { mutate, isPending } = useSaveMarkdown(document!);
  const canSave = editable && dirty && !isPending && !!editor;

  const save = () => {
    if (!canSave) return;
    mutate(editor.getMarkdown(), { onSuccess: () => setDirty(false) });
  };

  useHotkey(
    "Mod+S",
    (e) => {
      e.preventDefault();
      save();
    },
    { target: surfaceRef, enabled: editable },
  );

  if (!editable || !editor) return null;

  return (
    <Button
      size="sm"
      variant={dirty ? "brand" : "ghost"}
      disabled={!canSave}
      onClick={save}
    >
      {isPending ? <Loader2 className="animate-spin" /> : <SaveIcon />}
      {dirty ? "Save" : "Saved"}
    </Button>
  );
}
