import { useUploadStore } from "@/stores/use-upload-store";
import { RemoveFileButton } from "../cta/remove-file-button";
import { UploadGroupHeader } from "../header/upload-group-header";
import { UploadFile } from "../upload-file";

export function CompletedFiles() {
  const files = useUploadStore((s) => s.files);
  const completed = files.filter((f) => f.status === "complete");

  if (completed.length === 0) return null;

  return (
    <section>
      <UploadGroupHeader>Completed ({completed.length})</UploadGroupHeader>
      {completed.map((file) => (
        <UploadFile key={file.jobId} file={file}>
          <RemoveFileButton jobId={file.jobId} />
        </UploadFile>
      ))}
    </section>
  );
}
