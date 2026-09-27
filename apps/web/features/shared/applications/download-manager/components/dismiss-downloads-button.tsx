import { Button } from "@/components/ui/button";
import { useDownloadStore } from "@/stores/use-download-store";
import { X } from "lucide-react";
import { isActiveDownload } from "../lib/download-format";
import { removeDownload } from "../lib/download-manager";

export default function DismissDownloadsButton() {
  const items = useDownloadStore((s) => s.items);
  const hasPending = items.some(
    (item) => isActiveDownload(item) || item.status === "paused",
  );

  if (hasPending) return null;

  return (
    <Button
      variant="ghost"
      size="icon-sm"
      aria-label="Dismiss downloads"
      onClick={() => items.forEach((item) => removeDownload(item.id))}
    >
      <X />
    </Button>
  );
}
