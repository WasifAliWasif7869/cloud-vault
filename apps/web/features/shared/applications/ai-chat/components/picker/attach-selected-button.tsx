"use client";

import { Button } from "@cloudvault/ui/components/button";
import { useAiChatStore } from "@/stores/use-ai-chat-store";
import { PaperclipIcon } from "lucide-react";
import { useChatLimits } from "../../hooks/use-chat-limits";

export default function AttachSelectedButton() {
  const selection = useAiChatStore((state) => state.pickerSelection);
  const attached = useAiChatStore((state) => state.attachments.length);
  const addAttachments = useAiChatStore((state) => state.addAttachments);
  const setPickerOpen = useAiChatStore((state) => state.setPickerOpen);
  const { maxAttachments } = useChatLimits();
  const overLimit = attached + selection.size > maxAttachments;

  return (
    <Button
      variant="brand"
      disabled={!selection.size || overLimit}
      title={
        overLimit
          ? `Up to ${maxAttachments} ${maxAttachments === 1 ? "file" : "files"} per message`
          : undefined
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
