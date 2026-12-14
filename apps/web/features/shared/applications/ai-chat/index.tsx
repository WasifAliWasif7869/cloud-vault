"use client";

import { useAiChatStore } from "@/stores/use-ai-chat-store";
import ChatHeader from "./components/chat-header";
import ChatComposer from "./components/composer/chat-composer";
import Conversation from "./components/conversation/conversation";
import CloudVaultPickerDialog from "./components/picker/cloudvault-picker-dialog";
import ChatSidebar from "./components/sidebar/chat-sidebar";

export default function AiChat() {
  const draftVersion = useAiChatStore((state) => state.draft.version);

  return (
    <div className="flex min-h-0 grow bg-background">
      <ChatSidebar />
      <section className="flex min-w-0 grow flex-col">
        <ChatHeader />
        <Conversation />
        <ChatComposer key={draftVersion} />
      </section>
      <CloudVaultPickerDialog />
    </div>
  );
}
