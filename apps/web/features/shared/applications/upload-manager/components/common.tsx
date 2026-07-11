import { Button } from "@/components/ui/button";
import {
  AlertCircle,
  Ban,
  CheckCircle2,
  CirclePause,
  CloudUpload,
  FileDigit,
  UploadCloud,
  X,
} from "lucide-react";
import type { PropsWithChildren } from "react";
import { cancelUpload } from "../lib/upload-manager";
import type { StatusEnum } from "../types";

export function UploadGroupHeader({ children }: PropsWithChildren) {
  return (
    <h3 className="bg-white/2 px-3 py-1.5 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
      {children}
    </h3>
  );
}

export function CancelFileButton({ id }: { id: string }) {
  return (
    <Button variant="ghost" size="sm" onClick={() => cancelUpload(id)}>
      <X />
      Cancel
    </Button>
  );
}

export function RemoveFileButton({ id }: { id: string }) {
  return (
    <Button
      variant="hover-destructive"
      size="icon-sm"
      aria-label="Remove"
      onClick={() => cancelUpload(id)}
    >
      <X />
    </Button>
  );
}

export function UploadStatusIcon({ status }: { status: StatusEnum }) {
  switch (status) {
    case "uploading":
      return <UploadCloud className="size-5 animate-pulse text-primary" />;
    case "paused":
      return <CirclePause className="size-5 text-muted-foreground" />;
    case "completed":
      return <CheckCircle2 className="size-5 text-success" />;
    case "cancelled":
      return <Ban className="size-5 text-muted-foreground" />;
    case "failed":
    case "error":
      return <AlertCircle className="size-5 text-destructive" />;
    default:
      return <FileDigit className="size-5 animate-pulse text-info" />;
  }
}

export function UploadEmptyState() {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-3 px-6 py-10 text-center">
      <div className="grid size-16 place-items-center rounded-2xl bg-white/5">
        <CloudUpload className="size-8 text-muted-foreground" />
      </div>
      <div className="space-y-1">
        <p className="text-sm font-semibold text-foreground-strong">
          No uploads in progress
        </p>
        <p className="max-w-xs text-xs text-muted-foreground">
          Files will appear here once you start uploading them. Use the upload
          button to get started.
        </p>
      </div>
    </div>
  );
}
