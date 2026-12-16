"use client";

import { InputGroupButton } from "@cloudvault/ui/components/input-group";
import { useAiChatStore } from "@/stores/use-ai-chat-store";
import { XIcon } from "lucide-react";

export default function RemoveAttachmentButton({
  attachmentKey,
  name,
}: {
  attachmentKey: string;
  name: string;
}) {
  const removeAttachment = useAiChatStore((state) => state.removeAttachment);

  return (
    <InputGroupButton
      size="icon-xs"
      aria-label={`Remove ${name}`}
      onClick={() => removeAttachment(attachmentKey)}
    >
      <XIcon />
    </InputGroupButton>
  );
}
