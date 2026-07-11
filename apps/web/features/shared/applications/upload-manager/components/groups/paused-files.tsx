import { useUploadStore } from "@/stores/use-upload-store";
import { CancelFileButton } from "../cta/cancel-file-button";
import { ResumeFileButton } from "../cta/resume-file-button";
import { UploadGroupHeader } from "../header/upload-group-header";
import { UploadFile } from "../upload-file";

export function PausedFiles() {
  const files = useUploadStore((s) => s.files);
  const paused = files.filter((f) => f.status === "paused");

  if (paused.length === 0) return null;

  return (
    <section>
      <UploadGroupHeader>Paused ({paused.length})</UploadGroupHeader>
      {paused.map((file) => (
        <UploadFile key={file.id} file={file}>
          <ResumeFileButton id={file.id} />
          <CancelFileButton id={file.id} />
        </UploadFile>
      ))}
    </section>
  );
}
