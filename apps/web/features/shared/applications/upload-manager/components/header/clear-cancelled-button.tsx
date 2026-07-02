import { Button } from "@/components/ui/button";
import { useUploadStore } from "@/stores/use-upload-store";
import { Trash2 } from "lucide-react";

export function ClearCancelledButton() {
  const files = useUploadStore((s) => s.files);
  const clearCancelled = useUploadStore((s) => s.clearCancelled);
  const hasCancelled = files.some((f) => f.status === "cancelled");

  if (!hasCancelled) return null;

  return (
    <Button variant="ghost" size="sm" onClick={clearCancelled}>
      <Trash2 />
      Clear cancelled
    </Button>
  );
}
