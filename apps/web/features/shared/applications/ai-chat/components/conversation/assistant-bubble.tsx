import IconChip from "@/components/shared/icon-chip";
import { SparklesIcon } from "lucide-react";
import type { PropsWithChildren } from "react";

export default function AssistantBubble({ children }: PropsWithChildren) {
  return (
    <article aria-label="AI reply" className="flex items-start gap-3">
      <IconChip tone="brand" size="sm" className="mt-0.5">
        <SparklesIcon />
      </IconChip>
      <div className="flex min-w-0 flex-1 flex-col gap-2">{children}</div>
    </article>
  );
}
