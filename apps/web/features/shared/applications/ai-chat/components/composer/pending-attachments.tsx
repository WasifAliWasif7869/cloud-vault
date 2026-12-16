"use client";

import { InputGroupAddon } from "@cloudvault/ui/components/input-group";
import { useAiChatStore } from "@/stores/use-ai-chat-store";
import AttachmentChip from "../attachment-chip";
import RemoveAttachmentButton from "./remove-attachment-button";

export default function PendingAttachments() {
  const attachments = useAiChatStore((state) => state.attachments);

  if (!attachments.length) return null;

  return (
    <InputGroupAddon align="block-start">
      <ul aria-label="Files to send" className="flex flex-wrap gap-1.5">
        {attachments.map((attachment) => (
          <AttachmentChip
            key={attachment.key}
            name={attachment.name}
            size={attachment.size}
            source={attachment.source}
          >
            <RemoveAttachmentButton
              attachmentKey={attachment.key}
              name={attachment.name}
            />
          </AttachmentChip>
        ))}
      </ul>
    </InputGroupAddon>
  );
}
