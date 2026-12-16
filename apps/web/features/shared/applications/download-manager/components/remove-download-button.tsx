import { Button } from "@cloudvault/ui/components/button";
import { X } from "lucide-react";
import { removeDownload } from "../lib/download-manager";
import Hint from "@/components/shared/hint";

export default function RemoveDownloadButton({ id }: { id: string }) {
  return (
    <Hint label="Remove from list (keeps the file)">
      <Button
        variant="hover-destructive"
        size="icon-sm"
        aria-label="Remove"
        onClick={() => removeDownload(id)}
      >
        <X />
      </Button>
    </Hint>
  );
}
