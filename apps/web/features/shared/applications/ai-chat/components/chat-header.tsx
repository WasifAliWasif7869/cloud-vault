"use client";

import { useActiveChat } from "../hooks/use-active-chat";
import { useChats } from "../hooks/use-chats";
import PrimaryModel from "./primary-model";

export default function ChatHeader() {
  const { chatId } = useActiveChat();
  const { data } = useChats();
  const title = data?.find((chat) => chat.chatId === chatId)?.title;

  return (
    <header className="flex h-12 shrink-0 items-center justify-between gap-3 border-b border-border px-4">
      <h2 className="truncate text-sm font-medium text-foreground-strong">
        {chatId ? (title ?? "Chat") : "New chat"}
      </h2>
      <PrimaryModel />
    </header>
  );
}
