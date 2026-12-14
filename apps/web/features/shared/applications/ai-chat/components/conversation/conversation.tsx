"use client";

import { useAiChatStore } from "@/stores/use-ai-chat-store";
import { useActiveChat } from "../../hooks/use-active-chat";
import { useChatMessages } from "../../hooks/use-chat-messages";
import AssistantMessage from "./assistant-message";
import ChatIntro from "./chat-intro";
import MessageThread from "./message-thread";
import PendingTurn from "./pending-turn";
import ThreadError from "./thread-error";
import ThreadSkeleton from "./thread-skeleton";
import UserMessage from "./user-message";

export default function Conversation() {
  const { chatId } = useActiveChat();
  const { data, isPending, isError } = useChatMessages();
  const streamingHere = useAiChatStore(
    (state) => !!state.stream && state.stream.chatId === chatId,
  );

  if (!chatId && !streamingHere) return <ChatIntro />;
  if (chatId && isError) return <ThreadError />;
  if (chatId && isPending) return <ThreadSkeleton />;

  return (
    <MessageThread>
      {(data?.messages ?? []).map((message) =>
        message.role === "user" ? (
          <UserMessage key={message.messageId} message={message} />
        ) : (
          <AssistantMessage key={message.messageId} message={message} />
        ),
      )}
      {streamingHere ? <PendingTurn /> : null}
    </MessageThread>
  );
}
