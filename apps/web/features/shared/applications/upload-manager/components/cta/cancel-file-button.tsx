import { Button } from "@/components/ui/button";
import { X } from "lucide-react";
import { cancelUpload } from "../../lib/upload-manager";

export function CancelFileButton({ id }: { id: string }) {
  return (
    <Button variant="ghost" size="sm" onClick={() => cancelUpload(id)}>
      <X />
      Cancel
    </Button>
  );
}
