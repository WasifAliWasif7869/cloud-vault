import { Button } from "@cloudvault/ui/components/button";
import { useDownloadStore } from "@/stores/use-download-store";
import { X } from "lucide-react";
import { isActiveDownload } from "../lib/download-format";
import { removeDownload } from "../lib/download-manager";
import Hint from "@/components/shared/hint";

export default function DismissDownloadsButton() {
  const items = useDownloadStore((s) => s.items);
  const hasPending = items.some(
    (item) => isActiveDownload(item) || item.status === "paused",
  );

  if (hasPending) return null;

  return (
    <Hint label="Close download panel">
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label="Dismiss downloads"
        onClick={() => items.forEach((item) => removeDownload(item.id))}
      >
        <X />
      </Button>
    </Hint>
  );
}
