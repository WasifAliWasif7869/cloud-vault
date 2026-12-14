import { useQuery } from "@tanstack/react-query";
import { listChatModels } from "../lib/apis";
import { CHAT_MODELS_QUERY_KEY } from "../lib/chat";

export const useChatModels = () =>
  useQuery({
    queryKey: CHAT_MODELS_QUERY_KEY,
    queryFn: listChatModels,
    staleTime: Infinity,
  });
