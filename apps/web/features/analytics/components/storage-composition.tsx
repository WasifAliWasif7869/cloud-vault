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
import { Bar, BarChart, LabelList, XAxis, YAxis } from "recharts";
import { useStorageBreakdown } from "../hooks/use-storage-breakdown";
import { CATEGORY_COLOR, CATEGORY_LABEL } from "../lib/analytics";
import AnalyticsEmptyState from "./analytics-empty-state";

const chartConfig = { bytes: { label: "Stored" } } satisfies ChartConfig;

export default function StorageComposition() {
  const { data, isPending } = useStorageBreakdown();

  const rows = [...(data?.byCategory ?? [])]
    .sort((a, b) => b.bytes - a.bytes)
    .map((entry) => ({
      ...entry,
      label: CATEGORY_LABEL[entry.category],
      fill: CATEGORY_COLOR[entry.category],
    }));

  const maxBytes = Math.max(...rows.map((row) => row.bytes), 0);

  return (
    <Card className="gap-0">
      <CardHeader>
        <CardTitle>Storage by type</CardTitle>
        <CardDescription>
          Deduplicated bytes stored in your vault, by file category.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {isPending || !data ? (
          <Skeleton className="h-64 w-full rounded-lg" />
        ) : rows.length === 0 ? (
          <AnalyticsEmptyState message="Upload a few files to see how your storage breaks down." />
        ) : (
          <ChartContainer config={chartConfig} className="h-64 w-full">
            <BarChart
              accessibilityLayer
              data={rows}
              layout="vertical"
              margin={{ left: 8, right: 56 }}
            >
              <YAxis
                dataKey="label"
                type="category"
                tickLine={false}
                axisLine={false}
                width={84}
                tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
              />
              <XAxis
                dataKey="bytes"
                type="number"
                domain={[0, maxBytes * 1.25]}
                hide
              />
              <ChartTooltip
                cursor={false}
                content={
                  <ChartTooltipContent
                    hideLabel
                    formatter={(value, _name, item) => (
                      <div className="flex w-full justify-between gap-4">
                        <span className="text-muted-foreground">
                          {item.payload.label} · {item.payload.files} files
                        </span>
                        <span className="font-medium tabular-nums text-foreground-strong">
                          {formatBytes(Number(value))}
                        </span>
                      </div>
                    )}
                  />
                }
              />
              <Bar
                dataKey="bytes"
                radius={4}
                barSize={18}
                isAnimationActive={false}
              >
                <LabelList
                  dataKey="bytes"
                  position="right"
                  offset={8}
                  fill="var(--foreground-strong)"
                  fontSize={12}
                  formatter={(value: unknown) => formatBytes(Number(value))}
                />
              </Bar>
            </BarChart>
          </ChartContainer>
        )}
      </CardContent>
    </Card>
  );
}
