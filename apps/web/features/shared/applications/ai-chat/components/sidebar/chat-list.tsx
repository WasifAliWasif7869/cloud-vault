"use client";

import { Skeleton } from "@cloudvault/ui/components/skeleton";
import { useChats } from "../../hooks/use-chats";
import ChatItemMenu from "./chat-item-menu";
import ChatListItem from "./chat-list-item";

export default function ChatList() {
  const { data, isPending, isError } = useChats();

  if (isPending) {
    return (
      <div aria-hidden className="flex flex-col gap-1.5 p-1">
        {[0, 1, 2, 3, 4].map((row) => (
          <Skeleton key={row} className="h-8 w-full rounded-md" />
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <p className="px-2 py-6 text-center text-xs text-muted-foreground">
        Your chats couldn&apos;t be loaded.
      </p>
    );
  }

  if (!data.length) {
    return (
      <p className="px-2 py-6 text-center text-xs text-muted-foreground">
        Your conversations will show up here.
      </p>
    );
  }

  return (
    <ul className="flex flex-col gap-0.5">
      {data.map((chat) => (
        <ChatListItem key={chat.chatId} chat={chat}>
          <ChatItemMenu chatId={chat.chatId} title={chat.title} />
        </ChatListItem>
      ))}
    </ul>
  );
}
