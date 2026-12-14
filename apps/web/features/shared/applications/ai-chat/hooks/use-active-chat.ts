import { parseAsString, useQueryStates } from "nuqs";

export const useActiveChat = () => {
  const [state, setState] = useQueryStates({ aiChat: parseAsString });

  return {
    chatId: state.aiChat,
    setChatId: (chatId: string | null) => setState({ aiChat: chatId }),
  };
};
