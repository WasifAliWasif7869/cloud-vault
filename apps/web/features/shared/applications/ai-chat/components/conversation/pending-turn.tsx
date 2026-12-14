"use client";

import { useAiChatStore } from "@/stores/use-ai-chat-store";
import AttachmentChip from "../attachment-chip";
import AttachmentChips from "./attachment-chips";
import StreamingReply from "./streaming-reply";
import UserBubble from "./user-bubble";

export default function PendingTurn() {
  const stream = useAiChatStore((state) => state.stream);

  if (!stream) return null;

  return (
    <>
      {stream.accepted ? null : (
        <UserBubble content={stream.content}>
          {stream.attachments.length ? (
            <AttachmentChips>
              {stream.attachments.map((attachment, index) => (
                <AttachmentChip
                  key={`${attachment.name}-${index}`}
                  name={attachment.name}
                  size={attachment.size}
                  source={attachment.source}
                />
              ))}
            </AttachmentChips>
          ) : null}
        </UserBubble>
      )}
      <StreamingReply />
    </>
  );
}
