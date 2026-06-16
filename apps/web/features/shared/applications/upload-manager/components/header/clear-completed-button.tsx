import { Button } from "@/components/ui/button";
import { useFileStore } from "@/stores/use-file-store";
import { Trash2 } from "lucide-react";

export function ClearCompletedButton() {
  const files = useFileStore((s) => s.files);
  const clearCompleted = useFileStore((s) => s.clearCompleted);
  const hasCompleted = files.some((f) => f.status === "complete");

  if (!hasCompleted) return null;

  return (
    <Button variant="ghost" size="sm" onClick={clearCompleted}>
      <Trash2 />
      Clear completed
    </Button>
  );
}
