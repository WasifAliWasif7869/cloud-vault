import { Button } from "@/components/ui/button";
import { useFileStore } from "@/stores/use-file-store";
import { X } from "lucide-react";

export function RemoveFileButton({ jobId }: { jobId: string }) {
  const removeFile = useFileStore((s) => s.removeFile);

  return (
    <Button
      variant="hover-destructive"
      size="icon-sm"
      aria-label="Remove"
      onClick={() => removeFile(jobId)}
    >
      <X />
    </Button>
  );
}
