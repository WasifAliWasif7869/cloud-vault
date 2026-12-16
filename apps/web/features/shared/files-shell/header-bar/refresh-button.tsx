"use client";

import Hint from "@/components/shared/hint";
import { Button } from "@cloudvault/ui/components/button";
import { useRefreshFiles } from "@/features/my-files/hooks/use-refresh-files";
import { FILE_HOTKEYS } from "@/features/my-files/lib/file-hotkeys";
import { RotateCwIcon } from "lucide-react";

export default function RefreshButton() {
  const { refresh, isRefreshing } = useRefreshFiles();

  return (
    <Hint label="Refresh" shortcut={FILE_HOTKEYS.refresh[0]}>
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label="Refresh"
        aria-busy={isRefreshing || undefined}
        disabled={isRefreshing}
        onClick={() => void refresh()}
        data-refreshing={isRefreshing || undefined}
        className="shrink-0 data-refreshing:[&_svg]:animate-spin"
      >
        <RotateCwIcon />
      </Button>
    </Hint>
  );
}
