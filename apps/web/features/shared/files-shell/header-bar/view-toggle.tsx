"use client";

import { Button } from "@cloudvault/ui/components/button";
import Hint from "@/components/shared/hint";
import { useFilesView } from "@/features/my-files/hooks/use-files-view";
import { LayoutGridIcon, ListIcon } from "lucide-react";

export default function ViewToggle() {
  const { view, setView } = useFilesView();

  return (
    <div className="flex items-center gap-0.5 rounded-lg border border-border p-0.5">
      <Hint label="Grid view">
        <Button
          size="icon-sm"
          variant="active-primary"
          className="size-6"
          data-active={view === "grid" || undefined}
          onClick={() => setView("grid")}
          aria-label="Grid view"
        >
          <LayoutGridIcon />
        </Button>
      </Hint>
      <Hint label="List view">
        <Button
          size="icon-sm"
          variant="active-primary"
          className="size-6"
          data-active={view === "list" || undefined}
          onClick={() => setView("list")}
          aria-label="List view"
        >
          <ListIcon />
        </Button>
      </Hint>
    </div>
  );
}
