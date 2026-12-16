"use client";

import EmptyState from "@/components/shared/empty-state";
import { Button } from "@cloudvault/ui/components/button";
import { useAiChatStore } from "@/stores/use-ai-chat-store";
import { BotMessageSquareIcon } from "lucide-react";
import { EXAMPLE_PROMPTS } from "../../lib/chat";
import ModelChain from "./model-chain";

export default function ChatIntro() {
  const setDraftContent = useAiChatStore((state) => state.setDraftContent);

  return (
    <div className="flex grow items-center justify-center overflow-y-auto px-4 py-8">
      <EmptyState
        icon={<BotMessageSquareIcon />}
        tone="brand"
        title="Chat with AI about anything — or your files"
        description="Ask a question, or attach documents, code, PDFs, audio or video from CloudVault or your device. The AI reads them and remembers the whole conversation."
        className="max-w-lg"
      >
        <ModelChain />
        <div className="mt-3 flex flex-wrap justify-center gap-1.5">
          {EXAMPLE_PROMPTS.map((example) => (
            <Button
              key={example}
              size="xs"
              variant="outline"
              onClick={() => setDraftContent(example)}
            >
              {example}
            </Button>
          ))}
        </div>
      </EmptyState>
    </div>
  );
}
