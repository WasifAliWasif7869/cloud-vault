"use client";

import FormButton from "@/components/shared/form-button";
import { useAiChatStore } from "@/stores/use-ai-chat-store";
import { ArrowUpIcon } from "lucide-react";

export default function SendButton() {
  const streaming = useAiChatStore((state) => !!state.stream);

  if (streaming) return null;

  return (
    <FormButton
      type="submit"
      requireDirty={false}
      variant="brand"
      size="icon-sm"
      aria-label="Send message"
      title="Send (Enter)"
    >
      <ArrowUpIcon />
    </FormButton>
  );
}
