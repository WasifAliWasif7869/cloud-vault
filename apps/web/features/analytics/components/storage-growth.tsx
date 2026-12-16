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
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { useAnalyticsFilters } from "../hooks/use-analytics-filters";
import { useIngestionTimeline } from "../hooks/use-ingestion-timeline";
import { createByteAxisFormatter, formatBucketLabel } from "../lib/analytics";
import AnalyticsEmptyState from "./analytics-empty-state";

const chartConfig = {
  cumulativeBytes: { label: "Stored", color: "var(--chart-3)" },
} satisfies ChartConfig;

export default function StorageGrowth() {
  const { filters } = useAnalyticsFilters();
  const { data, isPending } = useIngestionTimeline(filters.period);

  const rows =
    data?.points.map((point) => ({
      ...point,
      label: formatBucketLabel(point.date, data.granularity, data.timezone),
    })) ?? [];

  const formatAxisBytes = createByteAxisFormatter(
    Math.max(...rows.map((row) => row.cumulativeBytes), 0),
  );

  return (
    <Card className="gap-0">
      <CardHeader>
        <CardTitle>Storage growth</CardTitle>
        <CardDescription>
          Cumulative stored bytes across the selected period.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {isPending || !data ? (
          <Skeleton className="h-64 w-full rounded-lg" />
        ) : rows.length === 0 ? (
          <AnalyticsEmptyState message="Nothing stored in this period yet." />
        ) : (
          <ChartContainer config={chartConfig} className="h-64 w-full">
            <AreaChart
              accessibilityLayer
              data={rows}
              margin={{ left: 4, right: 4 }}
            >
              <defs>
                <linearGradient
                  id="storage-growth-fill"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop
                    offset="0%"
                    stopColor="var(--color-cumulativeBytes)"
                    stopOpacity={0.35}
                  />
                  <stop
                    offset="100%"
                    stopColor="var(--color-cumulativeBytes)"
                    stopOpacity={0.02}
                  />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} stroke="var(--border)" />
              <XAxis
                dataKey="label"
                tickLine={false}
                axisLine={false}
                minTickGap={24}
                tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
              />
              <YAxis
                tickLine={false}
                axisLine={false}
                width={56}
                tickFormatter={formatAxisBytes}
                tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
              />
              <ChartTooltip
                content={
                  <ChartTooltipContent
                    formatter={(value) => (
                      <span className="font-medium tabular-nums text-foreground-strong">
                        {formatBytes(Number(value))}
                      </span>
                    )}
                  />
                }
              />
              <Area
                dataKey="cumulativeBytes"
                type="monotone"
                stroke="var(--color-cumulativeBytes)"
                strokeWidth={2}
                fill="url(#storage-growth-fill)"
                isAnimationActive={false}
              />
            </AreaChart>
          </ChartContainer>
        )}
      </CardContent>
    </Card>
  );
}
