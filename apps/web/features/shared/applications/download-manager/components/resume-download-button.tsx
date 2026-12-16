import { Button } from "@cloudvault/ui/components/button";
import { Play, RotateCcw } from "lucide-react";
import { resumeDownload } from "../lib/download-manager";
import Hint from "@/components/shared/hint";

export default function ResumeDownloadButton({
  id,
  isRetry = false,
}: {
  id: string;
  isRetry?: boolean;
}) {
  return (
    <Hint label={isRetry ? "Retry download" : "Resume download"}>
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label={isRetry ? "Retry" : "Resume"}
        onClick={() => resumeDownload(id)}
      >
        {isRetry ? <RotateCcw /> : <Play />}
      </Button>
    </Hint>
  );
}
