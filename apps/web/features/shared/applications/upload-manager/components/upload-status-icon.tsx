import {
  AlertCircle,
  Ban,
  CheckCircle2,
  CirclePause,
  FileDigit,
  UploadCloud,
} from "lucide-react";
import type { StatusEnum } from "../types";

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
