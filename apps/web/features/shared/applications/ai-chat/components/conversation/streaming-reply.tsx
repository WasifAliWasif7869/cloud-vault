"use client";

import { useAiChatStore } from "@/stores/use-ai-chat-store";
import AssistantBubble from "./assistant-bubble";
import MessageBlocks from "./blocks/message-blocks";
import LiveMeta from "./live-meta";

export default function StreamingReply() {
  const text = useAiChatStore((state) => state.stream?.text ?? "");
  const blocks = useAiChatStore((state) => state.stream?.blocks);

  return (
    <AssistantBubble>
      <div aria-live="polite" aria-busy="true">
        {text ? (
          <p className="text-sm whitespace-pre-wrap wrap-anywhere text-foreground after:ml-0.5 after:inline-block after:h-4 after:w-1.5 after:translate-y-0.5 after:animate-pulse after:rounded-sm after:bg-primary after:content-['']">
            {text}
          </p>
        ) : (
          <div
            className="flex items-center gap-1 py-2"
            aria-label="Waiting for reply"
          >
            {[0, 1, 2].map((dot) => (
              <span
                key={dot}
                className="size-1.5 animate-bounce rounded-full bg-muted-foreground"
                style={{ animationDelay: `${dot * 150}ms` }}
              />
            ))}
          </div>
        )}
      </div>
      {blocks?.length ? (
        <MessageBlocks blocks={blocks} messageId={null} />
      ) : null}
      <LiveMeta />
    </AssistantBubble>
  );
}
