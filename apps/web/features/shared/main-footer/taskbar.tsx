"use client";

import { Button } from "@/components/ui/button";
import { useWindowsStore } from "@/stores/use-windows-store";

export default function Taskbar() {
  const windows = useWindowsStore((s) => s.windows);
  const toggleMinimize = useWindowsStore((s) => s.toggleMinimize);

  if (windows.length === 0) return null;

  return (
    <div className="flex gap-1 items-center overflow-hidden">
      {windows.map((w) => (
        <Button
          key={w.id}
          variant="ghost"
          size="sm"
          onClick={() => toggleMinimize(w.id)}
          data-active={!w.minimized || undefined}
          className="max-w-40 data-active:bg-muted-background [&>svg]:size-4"
        >
          {w.meta.icon}
          <span className="truncate">{w.meta.title}</span>
        </Button>
      ))}
    </div>
  );
}
