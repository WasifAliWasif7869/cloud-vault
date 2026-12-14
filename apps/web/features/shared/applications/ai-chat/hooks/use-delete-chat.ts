import { useAiChatStore } from "@/stores/use-ai-chat-store";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { deleteChat } from "../lib/apis";
import { CHATS_QUERY_KEY, chatMessagesQueryKey } from "../lib/chat";
import { useActiveChat } from "./use-active-chat";

export const useDeleteChat = () => {
  const queryClient = useQueryClient();
  const { chatId: activeChatId, setChatId } = useActiveChat();

  return useMutation({
    mutationFn: (chatId: string) => {
      const { stream } = useAiChatStore.getState();
      if (stream?.chatId === chatId) stream.controller.abort();
      return deleteChat(chatId);
    },
    onSuccess: async (_, chatId) => {
      if (chatId === activeChatId) await setChatId(null);
      queryClient.removeQueries({ queryKey: chatMessagesQueryKey(chatId) });
      await queryClient.invalidateQueries({ queryKey: CHATS_QUERY_KEY });
    },
    onError: () => toast.error("Could not delete that chat."),
  });
};
