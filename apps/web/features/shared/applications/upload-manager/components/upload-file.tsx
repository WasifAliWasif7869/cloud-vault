import { formatBytes } from "@/lib/utils";
import type { FileStatus, SelectedFile } from "@/stores/use-file-store";
import type { ReactNode } from "react";
import { UploadProgress } from "./upload-progress";
import { UploadStatusIcon } from "./upload-status-icon";

// Footer text per status; active states fall back to the live percentage.
const STATUS_LABEL: Record<
  Exclude<FileStatus, "hashing" | "uploading">,
  string
> = {
  complete: "Complete",
  cancelled: "Cancelled",
  error: "Failed",
};

export function UploadFile({
  file,
  children,
}: {
  file: SelectedFile;
  children?: ReactNode;
}) {
  const progress = file.status === "complete" ? 100 : (file.progress ?? 0);
  const total = file.file.size;
  const loaded = Math.round((progress / 100) * total);

  return (
    <div className="border-b border-white/4 px-3 py-2.5 last:border-b-0">
      <div className="flex items-center gap-3">
        <div className="grid size-9 shrink-0 place-items-center rounded-lg bg-white/5">
          <UploadStatusIcon status={file.status} />
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-foreground-strong">
            {file.file.name}
          </p>
          <p className="text-xs text-muted-foreground">
            {formatBytes(loaded)} / {formatBytes(total)}
          </p>
        </div>
        {/* CTA slot — composed by the parent group */}
        <div className="flex items-center">{children}</div>
      </div>

      <div className="mt-2">
        <UploadProgress value={progress} variant={file.status} />
      </div>

      <div className="mt-1 flex items-center justify-between text-xs">
        <span
          data-status={file.status}
          className="font-medium data-[status=hashing]:text-info data-[status=uploading]:text-primary data-[status=complete]:text-success data-[status=cancelled]:text-muted-foreground data-[status=error]:text-destructive"
        >
          {file.status === "hashing" || file.status === "uploading"
            ? `${Math.round(progress)}%`
            : STATUS_LABEL[file.status]}
        </span>
        {file.status === "hashing" && file.speed ? (
          <span className="text-muted-foreground">
            {formatBytes(file.speed)}/s
          </span>
        ) : null}
      </div>
    </div>
  );
}
