"use client";

import { Button } from "@cloudvault/ui/components/button";
import { SquarePenIcon } from "lucide-react";
import { useActiveChat } from "../../hooks/use-active-chat";

export default function NewChatButton() {
  const { chatId, setChatId } = useActiveChat();

  return (
    <Button
      variant="outline"
      size="lg"
      className="w-full justify-start"
      disabled={!chatId}
      onClick={() => setChatId(null)}
    >
      <SquarePenIcon />
      New chat
    </Button>
  );
}
