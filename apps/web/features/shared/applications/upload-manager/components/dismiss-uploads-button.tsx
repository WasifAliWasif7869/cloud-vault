import { Button } from "@cloudvault/ui/components/button";
import { useUploadStore } from "@/stores/use-upload-store";
import { X } from "lucide-react";
import { cancelUpload } from "../lib/upload-manager";
import Hint from "@/components/shared/hint";

export function DismissUploadsButton() {
  const files = useUploadStore((s) => s.files);
  const hasPending = files.some(
    (f) =>
      f.status === "hashing" ||
      f.status === "uploading" ||
      f.status === "paused",
  );

  if (hasPending) return null;

  return (
    <Hint label="Close upload panel">
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label="Dismiss uploads"
        onClick={() => files.forEach((f) => cancelUpload(f.id))}
      >
        <X />
      </Button>
    </Hint>
  );
}
