import { Badge } from "@cloudvault/ui/components/badge";
import { TriangleAlertIcon } from "lucide-react";
import type { ChatMessage } from "../../lib/chat";
import AssistantBubble from "./assistant-bubble";
import CopyReplyButton from "./copy-reply-button";
import MessageBlocks from "./blocks/message-blocks";
import MarkdownContent from "./markdown-content";
import MessageMeta from "./message-meta";

export default function AssistantMessage({
  message,
}: {
  message: ChatMessage;
}) {
  return (
    <AssistantBubble>
      {message.content ? <MarkdownContent markdown={message.content} /> : null}
      {message.blocks.length ? (
        <MessageBlocks
          blocks={message.blocks}
          messageId={
            message.messageId.startsWith("local-") ? null : message.messageId
          }
        />
      ) : null}
      {message.status === "error" ? (
        <p
          role="alert"
          className="flex items-center gap-2 text-sm text-destructive-text"
        >
          <TriangleAlertIcon className="size-4 shrink-0" />
          {message.error ?? "The AI couldn't reply. Please try again."}
        </p>
      ) : null}
      <div className="flex flex-wrap items-center gap-2">
        {message.status === "stopped" ? (
          <Badge variant="warning">Stopped</Badge>
        ) : null}
        {message.content && message.status !== "error" ? (
          <CopyReplyButton text={message.content} />
        ) : null}
        {message.meta ? <MessageMeta meta={message.meta} /> : null}
      </div>
    </AssistantBubble>
  );
}
