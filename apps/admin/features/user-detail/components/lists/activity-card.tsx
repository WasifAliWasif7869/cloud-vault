"use client";

import { Badge } from "@cloudvault/ui/components/badge";
import { HistoryIcon } from "lucide-react";
import EmptyState from "@/components/shared/empty-state";
import SectionCard from "@/components/shared/section-card";
import { formatRelativeTime } from "@/lib/date";
import { useUserDetail } from "../../hooks/use-user-detail";
import { humanizeAction } from "../../lib/user-detail";

export default function ActivityCard() {
  const { data } = useUserDetail();
  if (!data) return null;

  return (
    <SectionCard title="Recent activity" description="Latest 20 events.">
      {data.activity.length === 0 ? (
        <EmptyState
          icon={<HistoryIcon />}
          title="No activity yet"
          className="py-6"
        />
      ) : (
        <ul className="flex max-h-96 flex-col divide-y divide-border overflow-y-auto">
          {data.activity.map((item) => (
            <li key={item.id} className="flex items-center gap-3 py-2">
              <span className="w-20 shrink-0">
                <Badge variant="neutral" className="capitalize">
                  {item.category}
                </Badge>
              </span>
              <div className="flex min-w-0 flex-1 flex-col">
                <span className="truncate text-sm text-foreground">
                  {humanizeAction(item.action)}
                  {item.target && (
                    <span className="text-foreground-strong">
                      {" "}
                      {item.target.name}
                    </span>
                  )}
                </span>
                <span className="truncate text-xs text-muted-foreground">
                  {[item.context.browser, item.context.os, item.context.ip]
                    .filter(Boolean)
                    .join(" • ")}
                </span>
              </div>
              <span className="shrink-0 text-xs text-muted-foreground">
                {item.createdAt ? formatRelativeTime(item.createdAt) : ""}
              </span>
            </li>
          ))}
        </ul>
      )}
    </SectionCard>
  );
}
