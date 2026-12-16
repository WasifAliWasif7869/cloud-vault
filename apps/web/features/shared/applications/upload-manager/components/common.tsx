import { Button } from "@cloudvault/ui/components/button";
import {
  AlertCircle,
  Ban,
  CheckCircle2,
  CirclePause,
  FileDigit,
  UploadCloud,
  X,
} from "lucide-react";
import type { PropsWithChildren } from "react";
import { cancelUpload } from "../lib/upload-manager";
import type { StatusEnum } from "../types";
import Hint from "@/components/shared/hint";

export function UploadGroupHeader({ children }: PropsWithChildren) {
  return (
    <h3 className="bg-muted px-3 py-1.5 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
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
    <Hint label="Remove from list">
      <Button
        variant="hover-destructive"
        size="icon-sm"
        aria-label="Remove"
        onClick={() => cancelUpload(id)}
      >
        <X />
      </Button>
    </Hint>
  );
}

export function UploadStatusIcon({ status }: { status: StatusEnum }) {
  switch (status) {
    case "uploading":
      return <UploadCloud className="size-5 animate-pulse text-primary-text" />;
    case "paused":
      return <CirclePause className="size-5 text-muted-foreground" />;
    case "completed":
      return <CheckCircle2 className="size-5 text-success-text" />;
    case "cancelled":
      return <Ban className="size-5 text-muted-foreground" />;
    case "failed":
    case "error":
      return <AlertCircle className="size-5 text-destructive-text" />;
    default:
      return <FileDigit className="size-5 animate-pulse text-info-text" />;
  }
}
