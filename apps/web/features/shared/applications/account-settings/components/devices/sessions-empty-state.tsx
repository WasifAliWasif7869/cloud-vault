import EmptyState from "@/components/shared/empty-state";
import { MonitorOff } from "lucide-react";

export default function SessionsEmptyState() {
  return (
    <EmptyState
      icon={<MonitorOff />}
      title="No active devices"
      description="Devices signed in to your account will show up here."
      className="rounded-xl border border-border bg-muted/40 p-8"
    />
  );
}
