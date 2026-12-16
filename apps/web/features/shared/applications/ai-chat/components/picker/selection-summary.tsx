"use client";

import { useAiChatStore } from "@/stores/use-ai-chat-store";
import { useChatLimits } from "../../hooks/use-chat-limits";

export default function SelectionSummary() {
  const selected = useAiChatStore((state) => state.pickerSelection.size);
  const attached = useAiChatStore((state) => state.attachments.length);
  const { maxAttachments } = useChatLimits();
  const remaining = Math.max(maxAttachments - attached, 0);

  return (
    <p className="mr-auto text-xs text-muted-foreground" aria-live="polite">
      {selected
        ? `${selected} selected`
        : `Select up to ${remaining} ${remaining === 1 ? "file" : "files"}`}
    </p>
  );
}
