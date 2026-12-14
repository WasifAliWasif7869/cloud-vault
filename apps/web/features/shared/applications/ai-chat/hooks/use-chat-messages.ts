import { useQuery } from "@tanstack/react-query";
import { listChatMessages } from "../lib/apis";
import { chatMessagesQueryKey } from "../lib/chat";
import { useActiveChat } from "./use-active-chat";

export const useChatMessages = () => {
  const { chatId } = useActiveChat();

  return useQuery({
    queryKey: chatMessagesQueryKey(chatId ?? ""),
    queryFn: ({ signal }) => listChatMessages(chatId!, signal),
    enabled: !!chatId,
    staleTime: 60_000,
  });
};
