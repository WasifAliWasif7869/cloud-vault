"use client";

import { Button } from "@/components/ui/button";
import { useAiChatStore } from "@/stores/use-ai-chat-store";
import { PaperclipIcon } from "lucide-react";
import { MAX_ATTACHMENTS } from "../../lib/chat";

export default function AttachSelectedButton() {
  const selection = useAiChatStore((state) => state.pickerSelection);
  const attached = useAiChatStore((state) => state.attachments.length);
  const addAttachments = useAiChatStore((state) => state.addAttachments);
  const setPickerOpen = useAiChatStore((state) => state.setPickerOpen);
  const overLimit = attached + selection.size > MAX_ATTACHMENTS;

  return (
    <Button
      variant="brand"
      disabled={!selection.size || overLimit}
      title={
        overLimit ? `Up to ${MAX_ATTACHMENTS} files per message` : undefined
      }
      onClick={() => {
        addAttachments([...selection.values()]);
        setPickerOpen(false);
      }}
    >
      <PaperclipIcon />
      Attach
    </Button>
  );
}
