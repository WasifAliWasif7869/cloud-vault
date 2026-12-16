"use client";

import { Button } from "@cloudvault/ui/components/button";
import { useAiChatStore } from "@/stores/use-ai-chat-store";
import { SquareIcon } from "lucide-react";

export default function StopButton() {
  const controller = useAiChatStore((state) => state.stream?.controller);

  if (!controller) return null;

  return (
    <Button
      type="button"
      variant="secondary"
      size="sm"
      aria-label="Stop generating"
      onClick={() => controller.abort()}
    >
      <SquareIcon className="fill-current" />
      Stop
    </Button>
  );
}
