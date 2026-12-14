import { useQuery } from "@tanstack/react-query";
import { listChats } from "../lib/apis";
import { CHATS_QUERY_KEY } from "../lib/chat";

export const useChats = () =>
  useQuery({ queryKey: CHATS_QUERY_KEY, queryFn: listChats });
