import { Button } from "@/components/ui/button";
import { X } from "lucide-react";
import { cancelUpload } from "../../lib/upload-manager";

export function RemoveFileButton({ id }: { id: string }) {
  return (
    <Button
      variant="hover-destructive"
      size="icon-sm"
      aria-label="Remove"
      onClick={() => cancelUpload(id)}
    >
      <X />
    </Button>
  );
}
