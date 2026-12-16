"use client";

import {
  ActionMenu,
  ActionMenuContent,
  ActionMenuItem,
  ActionMenuTrigger,
} from "@/components/shared/action-menu";
import GenericAlertDialog from "@/components/shared/generic-alert-dialog";
import { Button } from "@cloudvault/ui/components/button";
import { useAiChatStore } from "@/stores/use-ai-chat-store";
import { EllipsisIcon, PencilIcon, Trash2Icon } from "lucide-react";
import { useState } from "react";
import { useDeleteChat } from "../../hooks/use-delete-chat";

export default function ChatItemMenu({
  chatId,
  title,
}: {
  chatId: string;
  title: string;
}) {
  const [confirming, setConfirming] = useState(false);
  const setRenamingChatId = useAiChatStore((state) => state.setRenamingChatId);
  const { mutate, isPending } = useDeleteChat();

  return (
    <>
      <ActionMenu>
        <ActionMenuTrigger
          render={
            <Button
              variant="ghost"
              size="icon-xs"
              aria-label={`Options for ${title}`}
              className="opacity-0 group-hover/chat:opacity-100 group-data-active/chat:opacity-100 focus-visible:opacity-100 data-popup-open:opacity-100"
            />
          }
        >
          <EllipsisIcon />
        </ActionMenuTrigger>
        <ActionMenuContent
          align="end"
          className="w-40"
          finalFocus={() => useAiChatStore.getState().renamingChatId !== chatId}
        >
          <ActionMenuItem onClick={() => setRenamingChatId(chatId)}>
            <PencilIcon />
            Rename
          </ActionMenuItem>
          <ActionMenuItem
            variant="hover-destructive"
            onClick={() => setConfirming(true)}
          >
            <Trash2Icon />
            Delete
          </ActionMenuItem>
        </ActionMenuContent>
      </ActionMenu>
      <GenericAlertDialog
        open={confirming}
        onOpenChange={setConfirming}
        title="Delete this chat?"
        description={`“${title}” and all of its messages will be removed. This can't be undone.`}
        confirmLabel="Delete"
        pendingLabel="Deleting…"
        confirmVariant="destructive"
        isPending={isPending}
        onConfirm={() =>
          mutate(chatId, { onSuccess: () => setConfirming(false) })
        }
      />
    </>
  );
}
