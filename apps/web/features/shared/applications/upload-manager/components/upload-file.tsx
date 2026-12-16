import GoogleDriveIcon from "@/components/icons/google-drive-icon";
import { Badge } from "@cloudvault/ui/components/badge";
import { formatBytes } from "@/lib/format";
import type { ReactNode } from "react";
import type { StatusEnum, StoreFile, TagEnum } from "../types";
import { UploadStatusIcon } from "./common";
import { UploadProgress } from "./upload-progress";

const TAG_LABEL: Record<TagEnum, string> = {
  "already-exists": "(Already Exist)",
  waiting: "(Waiting)",
};

const STATUS_LABEL: Record<
  Exclude<StatusEnum, "hashing" | "uploading">,
  string
> = {
  paused: "Paused",
  completed: "Complete",
  cancelled: "Cancelled",
  failed: "Failed",
  error: "Failed",
};

export function UploadFile({
  file,
  children,
}: {
  file: StoreFile;
  children?: ReactNode;
}) {
  const isActive = file.status === "hashing" || file.status === "uploading";
  const progress = file.status === "completed" ? 100 : (file.progress ?? 0);
  const loaded = Math.round((progress / 100) * file.size);

  return (
    <div className="border-b border-border px-3 py-2.5 last:border-b-0">
      <div className="flex items-center gap-3">
        <div className="grid size-9 shrink-0 place-items-center rounded-lg bg-muted">
          <UploadStatusIcon status={file.status} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <p className="truncate text-sm font-medium text-foreground-strong">
              {file.name}
            </p>
            {file.source === "drive" ? (
              <Badge variant="neutral" className="shrink-0">
                <GoogleDriveIcon />
                Drive
              </Badge>
            ) : null}
            {file.tag ? (
              <span className="shrink-0 text-xs text-muted-foreground">
                {TAG_LABEL[file.tag] ?? file.tag}
              </span>
            ) : null}
          </div>
          <p className="text-xs text-muted-foreground">
            {formatBytes(loaded)} / {formatBytes(file.size)}
          </p>
        </div>
        <div className="flex items-center">{children}</div>
      </div>

      <div className="mt-2">
        <UploadProgress value={progress} variant={file.status} />
      </div>

      <div className="mt-1 flex items-center justify-between text-xs">
        <span
          data-status={file.status}
          className="font-medium data-[status=hashing]:text-info-text data-[status=uploading]:text-primary-text data-[status=paused]:text-muted-foreground data-[status=completed]:text-success-text data-[status=cancelled]:text-muted-foreground data-[status=failed]:text-destructive-text data-[status=error]:text-destructive-text"
        >
          {file.status === "hashing" || file.status === "uploading"
            ? `${Math.round(progress)}%`
            : STATUS_LABEL[file.status]}
        </span>
        {isActive && file.speed ? (
          <span className="text-muted-foreground">
            {formatBytes(file.speed)}/s
          </span>
        ) : null}
      </div>
    </div>
  );
}
