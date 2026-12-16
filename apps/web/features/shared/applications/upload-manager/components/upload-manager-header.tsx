import { Button } from "@cloudvault/ui/components/button";
import { useUploadStore } from "@/stores/use-upload-store";
import { ChevronDown, CloudUpload, Trash2 } from "lucide-react";
import { DismissUploadsButton } from "./dismiss-uploads-button";
import Hint from "@/components/shared/hint";

export function UploadManagerHeader({
  collapsed,
  onToggleCollapsed,
}: {
  collapsed: boolean;
  onToggleCollapsed: () => void;
}) {
  const files = useUploadStore((s) => s.files);
  const removeFile = useUploadStore((s) => s.removeFile);
  const verifying = files.filter((f) => f.status === "hashing").length;
  const uploading = files.filter((f) => f.status === "uploading").length;
  const paused = files.filter((f) => f.status === "paused").length;
  const completed = files.filter((f) => f.status === "completed");
  const active = verifying + uploading;

  return (
    <div className="headerbar flex cursor-grab items-center gap-3 px-3 py-2 active:cursor-grabbing">
      <CloudUpload className="size-5 shrink-0 text-primary-text" />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-foreground-strong">
          {active > 0
            ? `Uploading ${active} item${active === 1 ? "" : "s"}`
            : `${completed.length} upload${completed.length === 1 ? "" : "s"} complete`}
        </p>
        <p className="text-xs text-muted-foreground">
          {verifying} verifying, {uploading} uploading, {paused} paused
        </p>
      </div>
      <div className="flex items-center gap-1">
        {completed.length > 0 && !collapsed ? (
          <Hint label="Clear completed uploads">
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="Clear completed"
              onClick={() => completed.forEach((f) => removeFile(f.id))}
            >
              <Trash2 />
            </Button>
          </Hint>
        ) : null}
        <Hint label={collapsed ? "Expand uploads" : "Collapse uploads"}>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={collapsed ? "Expand uploads" : "Collapse uploads"}
            aria-expanded={!collapsed}
            onClick={onToggleCollapsed}
          >
            <ChevronDown
              data-collapsed={collapsed || undefined}
              className="transition-transform duration-(--duration-fast) ease-out-quad data-collapsed:rotate-180"
            />
          </Button>
        </Hint>
        <DismissUploadsButton />
      </div>
    </div>
  );
}
