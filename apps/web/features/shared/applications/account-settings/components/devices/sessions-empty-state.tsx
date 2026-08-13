import IconChip from "@/components/shared/icon-chip";
import { MonitorOff } from "lucide-react";

export default function SessionsEmptyState() {
  return (
    <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-border bg-muted/40 p-8">
      <IconChip tone="neutral" size="lg">
        <MonitorOff />
      </IconChip>
      <span className="text-sm font-medium text-foreground-strong">
        No active devices
      </span>
      <span className="text-center text-xs text-pretty text-muted-foreground">
        Devices signed in to your account will show up here.
      </span>
    </div>
  );
}
