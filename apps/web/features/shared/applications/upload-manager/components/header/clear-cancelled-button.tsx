import { Button } from "@/components/ui/button";
import { useFileStore } from "@/stores/use-file-store";
import { Trash2 } from "lucide-react";

export function ClearCancelledButton() {
  const files = useFileStore((s) => s.files);
  const clearCancelled = useFileStore((s) => s.clearCancelled);
  const hasCancelled = files.some((f) => f.status === "cancelled");

  if (!hasCancelled) return null;

  return (
    <Button variant="ghost" size="sm" onClick={clearCancelled}>
      <Trash2 />
      Clear cancelled
    </Button>
  );
}
