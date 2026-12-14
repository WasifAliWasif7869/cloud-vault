import { Badge } from "@/components/ui/badge";
import { TriangleAlertIcon } from "lucide-react";
import type { ChatMessage } from "../../lib/chat";
import AssistantBubble from "./assistant-bubble";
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
        {message.meta ? <MessageMeta meta={message.meta} /> : null}
      </div>
    </AssistantBubble>
  );
}
