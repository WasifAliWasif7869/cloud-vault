import { Button } from "@/components/ui/button";
import { useUploadStore } from "@/stores/use-upload-store";
import { Trash2 } from "lucide-react";

export function ClearCompletedButton() {
  const files = useUploadStore((s) => s.files);
  const clearCompleted = useUploadStore((s) => s.clearCompleted);
  const hasCompleted = files.some((f) => f.status === "complete");

  if (!hasCompleted) return null;

  return (
    <Button variant="ghost" size="sm" onClick={clearCompleted}>
      <Trash2 />
      Clear completed
    </Button>
  );
}
