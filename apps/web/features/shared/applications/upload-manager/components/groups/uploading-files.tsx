import { Button } from "@/components/ui/button";
import { useUploadStore } from "@/stores/use-upload-store";
import { Pause, X } from "lucide-react";
import { cancelUpload, pauseUpload } from "../../lib/upload-manager";
import { UploadGroupHeader } from "../header/upload-group-header";
import { UploadFile } from "../upload-file";

export function UploadingFiles() {
  const files = useUploadStore((s) => s.files);
  const uploading = files.filter((f) => f.status === "uploading");

  if (uploading.length === 0) return null;

  return (
    <section>
      <UploadGroupHeader>Uploading ({uploading.length})</UploadGroupHeader>
      {uploading.map((file) => (
        <UploadFile key={file.id} file={file}>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Pause"
            onClick={() => pauseUpload(file.id)}
          >
            <Pause />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => cancelUpload(file.id)}
          >
            <X />
            Cancel
          </Button>
        </UploadFile>
      ))}
    </section>
  );
}
