import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { listChatMessages, saveChatImage } from "../lib/apis";
import { chatMessagesQueryKey } from "../lib/chat";
import { useActiveChat } from "./use-active-chat";

type MessagesData = Awaited<ReturnType<typeof listChatMessages>>;

export const useSaveChatImage = () => {
  const queryClient = useQueryClient();
  const { chatId } = useActiveChat();

  return useMutation({
    mutationFn: ({
      messageId,
      imageId,
    }: {
      messageId: string;
      imageId: string;
    }) => saveChatImage(messageId, imageId),
    onSuccess: (documentId, { messageId, imageId }) => {
      if (chatId) {
        queryClient.setQueryData<MessagesData>(
          chatMessagesQueryKey(chatId),
          (current) =>
            current && {
              ...current,
              messages: current.messages.map((message) =>
                message.messageId === messageId
                  ? {
                      ...message,
                      blocks: message.blocks.map((block) =>
                        block.type === "image" && block.imageId === imageId
                          ? { ...block, documentId }
                          : block,
                      ),
                    }
                  : message,
              ),
            },
        );
      }
      toast.success("Image saved to My Files.");
    },
    onError: (error) =>
      toast.error(
        error instanceof Error ? error.message : "Could not save that image.",
      ),
  });
};
