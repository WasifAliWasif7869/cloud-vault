import { Button } from "@/components/ui/button";
import { X } from "lucide-react";
import { removeDownload } from "../lib/download-manager";

export default function RemoveDownloadButton({ id }: { id: string }) {
  return (
    <Button
      variant="hover-destructive"
      size="icon-sm"
      aria-label="Remove"
      onClick={() => removeDownload(id)}
    >
      <X />
    </Button>
  );
}
