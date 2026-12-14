"use client";

import { useAiChatStore } from "@/stores/use-ai-chat-store";
import { MAX_ATTACHMENTS } from "../../lib/chat";

export default function SelectionSummary() {
  const selected = useAiChatStore((state) => state.pickerSelection.size);
  const attached = useAiChatStore((state) => state.attachments.length);
  const remaining = MAX_ATTACHMENTS - attached;

  return (
    <p className="mr-auto text-xs text-muted-foreground" aria-live="polite">
      {selected
        ? `${selected} selected`
        : `Select up to ${remaining} ${remaining === 1 ? "file" : "files"}`}
    </p>
  );
}
