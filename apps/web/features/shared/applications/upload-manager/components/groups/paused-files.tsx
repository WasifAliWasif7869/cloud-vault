import { Button } from "@cloudvault/ui/components/button";
import { useUploadStore } from "@/stores/use-upload-store";
import { Play } from "lucide-react";
import { resumeUpload } from "../../lib/upload-manager";
import { CancelFileButton, UploadGroupHeader } from "../common";
import { UploadFile } from "../upload-file";
import Hint from "@/components/shared/hint";

export function PausedFiles() {
  const files = useUploadStore((s) => s.files);
  const paused = files.filter((f) => f.status === "paused");

  if (paused.length === 0) return null;

  return (
    <section>
      <UploadGroupHeader>Paused ({paused.length})</UploadGroupHeader>
      {paused.map((file) => (
        <UploadFile key={file.id} file={file}>
          <Hint label="Resume upload">
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="Resume"
              onClick={() => resumeUpload(file.id)}
            >
              <Play />
            </Button>
          </Hint>
          <CancelFileButton id={file.id} />
        </UploadFile>
      ))}
    </section>
  );
}
