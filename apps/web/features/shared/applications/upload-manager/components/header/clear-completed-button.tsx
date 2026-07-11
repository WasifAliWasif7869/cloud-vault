import { Button } from "@/components/ui/button";
import { useUploadStore } from "@/stores/use-upload-store";
import { Trash2 } from "lucide-react";

export function ClearCompletedButton() {
  const files = useUploadStore((s) => s.files);
  const removeFile = useUploadStore((s) => s.removeFile);
  const completed = files.filter((f) => f.status === "completed");

  if (completed.length === 0) return null;

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={() => completed.forEach((f) => removeFile(f.id))}
    >
      <Trash2 />
      Clear completed
    </Button>
  );
}
