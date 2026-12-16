"use client";

import { Badge } from "@cloudvault/ui/components/badge";
import type { PlanLimitKey } from "@cloudvault/settings";
import { formatLimitValue, LIMIT_FIELDS } from "@/features/shared/lib/limits";
import { useUserDetail } from "../../hooks/use-user-detail";

export default function OverridesSummary() {
  const { data } = useUserDetail();
  if (!data) return null;
  const keys = Object.keys(data.limitOverrides) as PlanLimitKey[];

  if (keys.length === 0) {
    return (
      <p className="text-xs text-muted-foreground">
        No custom limits. Everything comes from the {data.user.plan.name} plan.
      </p>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
      <span>In effect:</span>
      {keys.map((key) => (
        <Badge key={key} variant="info">
          {LIMIT_FIELDS.find((field) => field.key === key)?.label ?? key}:{" "}
          {formatLimitValue(key, data.limits[key])}
        </Badge>
      ))}
    </div>
  );
}
