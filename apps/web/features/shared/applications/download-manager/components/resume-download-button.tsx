import { Button } from "@/components/ui/button";
import { Play, RotateCcw } from "lucide-react";
import { resumeDownload } from "../lib/download-manager";

export default function ResumeDownloadButton({
  id,
  isRetry = false,
}: {
  id: string;
  isRetry?: boolean;
}) {
  return (
    <Button
      variant="ghost"
      size="icon-sm"
      aria-label={isRetry ? "Retry" : "Resume"}
      onClick={() => resumeDownload(id)}
    >
      {isRetry ? <RotateCcw /> : <Play />}
    </Button>
  );
}
