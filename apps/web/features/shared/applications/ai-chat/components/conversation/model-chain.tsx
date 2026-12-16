"use client";

import { Badge } from "@cloudvault/ui/components/badge";
import { ChevronRightIcon } from "lucide-react";
import { Fragment } from "react";
import { useChatModels } from "../../hooks/use-chat-models";

export default function ModelChain() {
  const { data } = useChatModels();

  if (!data?.length) return null;

  return (
    <div
      aria-label="Models used, in fallback order"
      className="mt-2 flex flex-wrap items-center justify-center gap-1 text-xs text-muted-foreground"
    >
      {data.map((model, index) => (
        <Fragment key={model.provider}>
          {index > 0 && <ChevronRightIcon aria-hidden className="size-3" />}
          <Badge variant="neutral" title={model.model}>
            {model.label}
          </Badge>
        </Fragment>
      ))}
    </div>
  );
}
