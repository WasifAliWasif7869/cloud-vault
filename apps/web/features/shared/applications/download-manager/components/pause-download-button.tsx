import { Button } from "@cloudvault/ui/components/button";
import { Pause } from "lucide-react";
import { pauseDownload } from "../lib/download-manager";
import Hint from "@/components/shared/hint";

export default function PauseDownloadButton({ id }: { id: string }) {
  return (
    <Hint label="Pause download">
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label="Pause"
        onClick={() => pauseDownload(id)}
      >
        <Pause />
      </Button>
    </Hint>
  );
}
