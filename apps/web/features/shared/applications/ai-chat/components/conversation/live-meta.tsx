"use client";

import { useAiChatStore, type ChatStream } from "@/stores/use-ai-chat-store";
import { ClockIcon, CpuIcon } from "lucide-react";
import { PROVIDER_LABELS } from "../../lib/chat";
import ElapsedTime from "./elapsed-time";
import MetaItem from "./meta-item";

const statusLabel = (stream: ChatStream) => {
  if (!stream.accepted) return "Reading your message and attachments…";
  if (!stream.provider) return "Preparing the conversation…";
  if (stream.toolStatus) return stream.toolStatus;
  return stream.text ? "Writing…" : "Thinking…";
};

export default function LiveMeta() {
  const stream = useAiChatStore((state) => state.stream);

  if (!stream) return null;

  const fallbackFrom = stream.failedProviders
    .map((provider) => PROVIDER_LABELS[provider])
    .join(", ");

  return (
    <dl className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
      <div className="flex items-center">
        <dt className="sr-only">Status</dt>
        <dd className="text-primary-text">{statusLabel(stream)}</dd>
      </div>
      {stream.provider ? (
        <MetaItem icon={<CpuIcon />} label="Model">
          {stream.provider.label} · {stream.provider.model}
        </MetaItem>
      ) : null}
      <MetaItem icon={<ClockIcon />} label="Elapsed">
        <ElapsedTime startedAt={stream.startedAt} />
      </MetaItem>
      {fallbackFrom ? (
        <span className="text-warning-text">
          {fallbackFrom} unavailable, switched models
        </span>
      ) : null}
    </dl>
  );
}
