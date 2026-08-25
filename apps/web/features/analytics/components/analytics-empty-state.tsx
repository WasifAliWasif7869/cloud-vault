import { Inbox } from "lucide-react";

export default function AnalyticsEmptyState({ message }: { message: string }) {
  return (
    <div className="flex h-56 flex-col items-center justify-center gap-2 text-center">
      <Inbox className="size-6 text-muted-foreground" />
      <p className="max-w-64 text-sm text-muted-foreground">{message}</p>
    </div>
  );
}
