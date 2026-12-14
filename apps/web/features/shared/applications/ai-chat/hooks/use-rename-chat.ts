import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { renameChat } from "../lib/apis";
import { CHATS_QUERY_KEY } from "../lib/chat";

export const useRenameChat = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ chatId, title }: { chatId: string; title: string }) =>
      renameChat(chatId, title),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: CHATS_QUERY_KEY });
    },
    onError: () => toast.error("Could not rename that chat."),
  });
};
