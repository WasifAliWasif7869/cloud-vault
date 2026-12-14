import { CHAT_PROVIDERS } from "../../../../lib/chat/chat.providers.js";

export const listChatModels = () => CHAT_PROVIDERS.map(({ id, label, model }) => ({ provider: id, label, model }));
