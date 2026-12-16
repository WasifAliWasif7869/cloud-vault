"use client";

import { Button } from "@cloudvault/ui/components/button";
import { useAnalyticsFilters } from "../hooks/use-analytics-filters";
import { TIMELINE_PERIODS } from "../lib/analytics";

export default function PeriodTabs() {
  const { filters, setPeriod } = useAnalyticsFilters();

  return (
    <div className="flex items-center gap-1 rounded-lg bg-muted p-0.5">
      {TIMELINE_PERIODS.map((period) => (
        <Button
          key={period.value}
          size="sm"
          variant="ghost"
          data-active={period.value === filters.period || undefined}
          className="h-7 px-2.5 text-xs data-active:bg-secondary data-active:text-foreground-strong"
          onClick={() => setPeriod(period.value)}
        >
          {period.label}
        </Button>
      ))}
    </div>
  );
}
