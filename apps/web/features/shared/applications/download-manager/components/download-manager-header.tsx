import { Button } from "@cloudvault/ui/components/button";
import { useDownloadStore } from "@/stores/use-download-store";
import { ChevronDown, DownloadCloud, Trash2 } from "lucide-react";
import { isActiveDownload } from "../lib/download-format";
import { removeDownload } from "../lib/download-manager";
import DismissDownloadsButton from "./dismiss-downloads-button";
import Hint from "@/components/shared/hint";

export default function DownloadManagerHeader({
  collapsed,
  onToggleCollapsed,
}: {
  collapsed: boolean;
  onToggleCollapsed: () => void;
}) {
  const items = useDownloadStore((s) => s.items);
  const active = items.filter(isActiveDownload).length;
  const paused = items.filter((item) => item.status === "paused").length;
  const failed = items.filter((item) => item.status === "error").length;
  const completed = items.filter((item) => item.status === "completed");

  return (
    <div className="headerbar flex cursor-grab items-center gap-3 px-3 py-2 active:cursor-grabbing">
      <DownloadCloud className="size-5 shrink-0 text-primary-text" />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-foreground-strong">
          {active > 0
            ? `Downloading ${active} item${active === 1 ? "" : "s"}`
            : `${completed.length} download${completed.length === 1 ? "" : "s"} complete`}
        </p>
        <p className="text-xs text-muted-foreground">
          {active} downloading, {paused} paused
          {failed > 0 ? `, ${failed} failed` : ""}
        </p>
      </div>
      <div className="flex items-center gap-1">
        {completed.length > 0 && !collapsed ? (
          <Hint label="Clear completed downloads">
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="Clear completed"
              onClick={() =>
                completed.forEach((item) => removeDownload(item.id))
              }
            >
              <Trash2 />
            </Button>
          </Hint>
        ) : null}
        <Hint label={collapsed ? "Expand downloads" : "Collapse downloads"}>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={collapsed ? "Expand downloads" : "Collapse downloads"}
            aria-expanded={!collapsed}
            onClick={onToggleCollapsed}
          >
            <ChevronDown
              data-collapsed={collapsed || undefined}
              className="transition-transform duration-(--duration-fast) ease-out-quad data-collapsed:rotate-180"
            />
          </Button>
        </Hint>
        <DismissDownloadsButton />
      </div>
    </div>
  );
}
