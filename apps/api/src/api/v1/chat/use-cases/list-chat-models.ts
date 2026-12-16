import { getChatProviders } from "../../../../lib/chat/chat.providers.js";

export const listChatModels = () => getChatProviders().map(({ id, label, model }) => ({ provider: id, label, model }));
