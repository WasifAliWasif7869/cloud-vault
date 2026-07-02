import { useUploadStore } from "@/stores/use-upload-store";
import { RemoveFileButton } from "../cta/remove-file-button";
import { UploadGroupHeader } from "../header/upload-group-header";
import { UploadFile } from "../upload-file";

export function CancelledFiles() {
  const files = useUploadStore((s) => s.files);
  const cancelled = files.filter((f) => f.status === "cancelled");

  if (cancelled.length === 0) return null;

  return (
    <section>
      <UploadGroupHeader>Cancelled ({cancelled.length})</UploadGroupHeader>
      {cancelled.map((file) => (
        <UploadFile key={file.jobId} file={file}>
          <RemoveFileButton jobId={file.jobId} />
        </UploadFile>
      ))}
    </section>
  );
}
