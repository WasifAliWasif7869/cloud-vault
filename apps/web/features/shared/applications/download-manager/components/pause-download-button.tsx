import { Button } from "@/components/ui/button";
import { Pause } from "lucide-react";
import { pauseDownload } from "../lib/download-manager";

export default function PauseDownloadButton({ id }: { id: string }) {
  return (
    <Button
      variant="ghost"
      size="icon-sm"
      aria-label="Pause"
      onClick={() => pauseDownload(id)}
    >
      <Pause />
    </Button>
  );
}
