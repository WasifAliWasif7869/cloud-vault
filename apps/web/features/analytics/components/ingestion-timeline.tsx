"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@cloudvault/ui/components/card";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@cloudvault/ui/components/chart";
import { Skeleton } from "@cloudvault/ui/components/skeleton";
import { formatBytes } from "@/lib/format";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { useAnalyticsFilters } from "../hooks/use-analytics-filters";
import { useIngestionTimeline } from "../hooks/use-ingestion-timeline";
import { formatBucketLabel } from "../lib/analytics";
import AnalyticsEmptyState from "./analytics-empty-state";
import PeriodTabs from "./period-tabs";

const chartConfig = {
  files: { label: "Files added", color: "var(--chart-1)" },
} satisfies ChartConfig;

export default function IngestionTimeline() {
  const { filters } = useAnalyticsFilters();
  const { data, isPending } = useIngestionTimeline(filters.period);

  const rows =
    data?.points.map((point) => ({
      ...point,
      label: formatBucketLabel(point.date, data.granularity, data.timezone),
    })) ?? [];
  const totalFiles = rows.reduce((sum, row) => sum + row.files, 0);

  return (
    <Card className="gap-0">
      <CardHeader>
        <CardTitle>Ingestion</CardTitle>
        <CardDescription>
          Files added per {data?.granularity === "month" ? "month" : "day"}.
        </CardDescription>
        <div className="mt-3">
          <PeriodTabs />
        </div>
      </CardHeader>
      <CardContent>
        {isPending || !data ? (
          <Skeleton className="h-64 w-full rounded-lg" />
        ) : totalFiles === 0 ? (
          <AnalyticsEmptyState message="No files were added in this period." />
        ) : (
          <ChartContainer config={chartConfig} className="h-64 w-full">
            <BarChart
              accessibilityLayer
              data={rows}
              margin={{ left: 4, right: 4 }}
            >
              <CartesianGrid vertical={false} stroke="var(--border)" />
              <XAxis
                dataKey="label"
                tickLine={false}
                axisLine={false}
                minTickGap={24}
                tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
              />
              <YAxis
                allowDecimals={false}
                tickLine={false}
                axisLine={false}
                width={28}
                tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
              />
              <ChartTooltip
                content={
                  <ChartTooltipContent
                    formatter={(value, _name, item) => (
                      <div className="flex w-full justify-between gap-4">
                        <span className="text-muted-foreground">
                          {value} files · {formatBytes(item.payload.bytes)}
                        </span>
                      </div>
                    )}
                  />
                }
              />
              <Bar
                dataKey="files"
                fill="var(--color-files)"
                radius={4}
                isAnimationActive={false}
              />
            </BarChart>
          </ChartContainer>
        )}
      </CardContent>
    </Card>
  );
}
