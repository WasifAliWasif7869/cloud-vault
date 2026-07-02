import { Button } from "@/components/ui/button";
import { useUploadStore } from "@/stores/use-upload-store";
import { X } from "lucide-react";

export function RemoveFileButton({ jobId }: { jobId: string }) {
  const removeFile = useUploadStore((s) => s.removeFile);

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
