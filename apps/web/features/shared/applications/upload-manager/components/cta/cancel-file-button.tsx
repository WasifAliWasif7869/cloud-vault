import { Button } from "@/components/ui/button";
import { useUploadStore } from "@/stores/use-upload-store";
import { X } from "lucide-react";

export function CancelFileButton({ jobId }: { jobId: string }) {
  const cancelFile = useUploadStore((s) => s.cancelFile);

  return (
    <Button variant="ghost" size="sm" onClick={() => cancelFile(jobId)}>
      <X />
      Cancel
    </Button>
  );
}
