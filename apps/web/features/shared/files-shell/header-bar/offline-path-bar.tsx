import { CloudOff } from "lucide-react";

export default function OfflinePathBar() {
  return (
    <div className="grow bg-accent py-1 px-2 flex gap-1 rounded-sm ring-border ring-1 items-center">
      <span className="flex items-center gap-1 py-0.5 px-1 text-foreground-strong [&>svg]:size-3">
        <CloudOff />
        <span className="text-sm">Offline</span>
      </span>
    </div>
  );
}
