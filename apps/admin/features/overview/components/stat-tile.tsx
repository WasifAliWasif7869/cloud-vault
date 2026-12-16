import { Card } from "@cloudvault/ui/components/card";
import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";

export default function StatTile({
  label,
  value,
  hint,
  icon: Icon,
  trend,
  className,
}: {
  label: string;
  value: string;
  hint?: string;
  icon?: LucideIcon;
  trend?: "up" | "down" | "flat";
  className?: string;
}) {
  return (
    <Card className={cn("gap-0 p-4", className)}>
      <div className="flex items-center gap-2">
        {Icon && <Icon className="size-4 text-muted-foreground" />}
        <p className="text-xs font-semibold tracking-widest uppercase text-muted-foreground">
          {label}
        </p>
      </div>
      <p className="mt-2 text-2xl font-semibold text-foreground-strong tabular-nums">
        {value}
      </p>
      {hint && (
        <p
          data-trend={trend}
          className="mt-1 text-xs text-muted-foreground data-[trend=up]:text-success-text data-[trend=down]:text-destructive-text"
        >
          {hint}
        </p>
      )}
    </Card>
  );
}
