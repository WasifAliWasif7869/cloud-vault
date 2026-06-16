import { Button } from "@/components/ui/button";
import { useFileStore } from "@/stores/use-file-store";
import { X } from "lucide-react";

export function CancelFileButton({ jobId }: { jobId: string }) {
  const cancelFile = useFileStore((s) => s.cancelFile);

  return (
    <Button variant="ghost" size="sm" onClick={() => cancelFile(jobId)}>
      <X />
      Cancel
    </Button>
  );
}
