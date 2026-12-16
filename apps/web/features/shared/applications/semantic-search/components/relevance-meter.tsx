import { Badge } from "@cloudvault/ui/components/badge";
import { relevanceLevel } from "../lib/smart-search";

export default function RelevanceMeter({ relevance }: { relevance: number }) {
  const level = relevanceLevel(relevance);
  const percent = Math.round(relevance * 100);

  return (
    <div className="flex shrink-0 flex-col items-end gap-1.5">
      <Badge variant={level.tone}>{level.label}</Badge>
      <div className="flex items-center gap-2">
        <div
          role="meter"
          aria-label="Relevance"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
          className="h-1.5 w-20 overflow-hidden rounded-full bg-muted"
        >
          <div
            className="h-full rounded-full bg-primary"
            style={{ width: `${percent}%` }}
          />
        </div>
        <span className="w-8 text-right text-xs tabular-nums text-foreground-strong">
          {percent}%
        </span>
      </div>
    </div>
  );
}
