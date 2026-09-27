import {
  AlertCircle,
  CheckCircle2,
  CirclePause,
  DownloadCloud,
  Loader2,
} from "lucide-react";
import type { DownloadStatus } from "../types";

export default function DownloadStatusIcon({
  status,
}: {
  status: DownloadStatus;
}) {
  switch (status) {
    case "downloading":
      return (
        <DownloadCloud className="size-5 animate-pulse text-primary-text" />
      );
    case "paused":
      return <CirclePause className="size-5 text-muted-foreground" />;
    case "completed":
      return <CheckCircle2 className="size-5 text-success-text" />;
    case "error":
      return <AlertCircle className="size-5 text-destructive-text" />;
    default:
      return <Loader2 className="size-5 animate-spin text-info-text" />;
  }
}
