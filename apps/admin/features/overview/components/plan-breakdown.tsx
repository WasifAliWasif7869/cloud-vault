"use client";

import { Badge } from "@cloudvault/ui/components/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@cloudvault/ui/components/card";
import { ProgressBar } from "@cloudvault/ui/components/progress-bar";
import { Skeleton } from "@cloudvault/ui/components/skeleton";
import { formatNumber } from "@/lib/format";
import { PLAN_BADGE_VARIANT } from "@/lib/plans";
import { useOverview } from "../hooks/use-overview";
import { share } from "../lib/overview";

export default function PlanBreakdown() {
  const { data, isPending } = useOverview();
  const total = data?.users.total ?? 0;

  return (
    <Card className="gap-0">
      <CardHeader>
        <CardTitle>Plans</CardTitle>
        <CardDescription>Accounts on each plan.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4 pt-4">
        {isPending
          ? Array.from({ length: 3 }, (_, index) => (
              <Skeleton key={index} className="h-12 w-full rounded-lg" />
            ))
          : data?.plans.map((plan) => (
              <div key={plan.id} className="flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <Badge variant={PLAN_BADGE_VARIANT[plan.id]}>{plan.name}</Badge>
                  <span className="text-xs text-muted-foreground tabular-nums">
                    <span className="font-medium text-foreground-strong">
                      {formatNumber(plan.users)}
                    </span>{" "}
                    users
                    {plan.id !== "free" &&
                      ` · ${formatNumber(plan.paying)} paying`}
                  </span>
                </div>
                <ProgressBar
                  value={share(plan.users, total)}
                  aria-label={`${plan.name} share of users`}
                />
              </div>
            ))}
      </CardContent>
    </Card>
  );
}
