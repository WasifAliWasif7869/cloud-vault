"use client";

import { ContextMenuRadioItem } from "@cloudvault/ui/components/context-menu";
import { useWindowsStore } from "@/stores/use-windows-store";

export default function DockWindowItem({ id }: { id: string }) {
  const title = useWindowsStore((state) => state.byId[id]?.meta.title);
  const minimized = useWindowsStore((state) => state.byId[id]?.minimized);

  return (
    <ContextMenuRadioItem
      value={id}
      data-minimized={minimized || undefined}
      className="data-minimized:text-muted-foreground"
      title={title}
    >
      <span className="truncate">{title}</span>
    </ContextMenuRadioItem>
  );
}
