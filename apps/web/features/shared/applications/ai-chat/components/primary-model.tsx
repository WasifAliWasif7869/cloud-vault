"use client";

import { CpuIcon } from "lucide-react";
import { useChatModels } from "../hooks/use-chat-models";

export default function PrimaryModel() {
  const { data } = useChatModels();
  const primary = data?.[0];

  if (!primary) return null;

  return (
    <span
      className="flex shrink-0 items-center gap-1.5 text-xs text-muted-foreground"
      title={`Replies come from ${primary.label} first`}
    >
      <CpuIcon className="size-3.5" />
      {primary.model}
    </span>
  );
}
