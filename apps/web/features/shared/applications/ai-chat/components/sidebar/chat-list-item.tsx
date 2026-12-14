"use client";

import { useAiChatStore } from "@/stores/use-ai-chat-store";
import { Loader2Icon, MessageSquareIcon } from "lucide-react";
import type { PropsWithChildren } from "react";
import { useActiveChat } from "../../hooks/use-active-chat";
import type { Chat } from "../../lib/chat";
import ChatTitle from "./chat-title";

export default function ChatListItem({
  chat,
  children,
}: PropsWithChildren<{ chat: Chat }>) {
  const { chatId, setChatId } = useActiveChat();
  const streaming = useAiChatStore(
    (state) => state.stream?.chatId === chat.chatId,
  );
  const editing = useAiChatStore(
    (state) => state.renamingChatId === chat.chatId,
  );
  const active = chat.chatId === chatId;
  const Row = editing ? "div" : "button";

  return (
    <li
      data-active={active || undefined}
      className="group/chat flex items-center gap-1 rounded-md pr-1 transition-colors duration-(--duration-fast) ease-out-quad hover:bg-accent data-active:bg-primary/20"
    >
      <Row
        {...(editing
          ? {}
          : {
              type: "button" as const,
              "aria-current": active ? ("page" as const) : undefined,
              onClick: () => setChatId(chat.chatId),
            })}
        className="flex min-w-0 flex-1 cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm text-foreground outline-none focus-visible:outline-2 focus-visible:outline-ring group-data-active/chat:text-primary-text"
      >
        {streaming ? (
          <Loader2Icon className="size-4 shrink-0 animate-spin" />
        ) : (
          <MessageSquareIcon className="size-4 shrink-0 text-muted-foreground group-data-active/chat:text-primary-text" />
        )}
        <ChatTitle chatId={chat.chatId} title={chat.title} />
      </Row>
      {children}
    </li>
  );
}
