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
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { formatNumber } from "@/lib/format";
import { useOverview } from "../hooks/use-overview";
import { formatSignupDay } from "../lib/overview";

const chartConfig = {
  count: { label: "Sign-ups", color: "var(--chart-1)" },
} satisfies ChartConfig;

export default function SignupsChart() {
  const { data, isPending } = useOverview();

  const rows =
    data?.signupsByDay.map((point) => ({
      ...point,
      label: formatSignupDay(point.day),
    })) ?? [];
  const total = rows.reduce((sum, row) => sum + row.count, 0);

  return (
    <Card className="gap-0 lg:col-span-2">
      <CardHeader>
        <CardTitle>Sign-ups</CardTitle>
        <CardDescription>
          {isPending
            ? "New accounts per day over the last 30 days."
            : `${formatNumber(total)} new ${total === 1 ? "account" : "accounts"} in the last 30 days.`}
        </CardDescription>
      </CardHeader>
      <CardContent className="pt-4">
        {isPending ? (
          <Skeleton className="h-64 w-full rounded-lg" />
        ) : (
          <ChartContainer config={chartConfig} className="h-64 w-full">
            <BarChart accessibilityLayer data={rows} margin={{ left: 4, right: 4 }}>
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
                width={32}
                allowDecimals={false}
                tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
              />
              <ChartTooltip
                cursor={{ fill: "var(--muted)" }}
                content={<ChartTooltipContent />}
              />
              <Bar
                dataKey="count"
                fill="var(--color-count)"
                radius={[4, 4, 0, 0]}
                maxBarSize={24}
                isAnimationActive={false}
              />
            </BarChart>
          </ChartContainer>
        )}
      </CardContent>
    </Card>
  );
}
