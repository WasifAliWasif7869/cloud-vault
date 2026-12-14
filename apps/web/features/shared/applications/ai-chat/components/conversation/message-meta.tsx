import {
  ArrowDownIcon,
  ArrowUpIcon,
  ClockIcon,
  CpuIcon,
  ZapIcon,
} from "lucide-react";
import {
  type ChatReplyMeta,
  formatDuration,
  formatTokens,
  PROVIDER_LABELS,
} from "../../lib/chat";
import MetaItem from "./meta-item";

export default function MessageMeta({ meta }: { meta: ChatReplyMeta }) {
  const fallbackFrom = meta.failedProviders
    .map((provider) => PROVIDER_LABELS[provider])
    .join(", ");

  return (
    <dl className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
      {meta.provider ? (
        <MetaItem icon={<CpuIcon />} label="Model">
          {PROVIDER_LABELS[meta.provider]}
          {meta.model ? (
            <span className="text-muted-foreground"> · {meta.model}</span>
          ) : null}
        </MetaItem>
      ) : null}
      {meta.durationMs !== null ? (
        <MetaItem icon={<ClockIcon />} label="Total time">
          {formatDuration(meta.durationMs)}
        </MetaItem>
      ) : null}
      {meta.firstTokenMs !== null ? (
        <MetaItem icon={<ZapIcon />} label="Time to first token">
          {formatDuration(meta.firstTokenMs)}
        </MetaItem>
      ) : null}
      {meta.inputTokens !== null ? (
        <MetaItem icon={<ArrowUpIcon />} label="Input tokens">
          {formatTokens(meta.inputTokens)} in
        </MetaItem>
      ) : null}
      {meta.outputTokens !== null ? (
        <MetaItem icon={<ArrowDownIcon />} label="Output tokens">
          {formatTokens(meta.outputTokens)} out
        </MetaItem>
      ) : null}
      {fallbackFrom ? (
        <span className="text-warning-text">
          Fell back after {fallbackFrom} failed
        </span>
      ) : null}
    </dl>
  );
}
