import { useFileStore } from "@/stores/use-file-store";
import { CancelFileButton } from "../cta/cancel-file-button";
import { UploadGroupHeader } from "../header/upload-group-header";
import { UploadFile } from "../upload-file";

export function UploadingFiles() {
  const files = useFileStore((s) => s.files);
  const uploading = files.filter((f) => f.status === "uploading");

  if (uploading.length === 0) return null;

  return (
    <section>
      <UploadGroupHeader>Uploading ({uploading.length})</UploadGroupHeader>
      {uploading.map((file) => (
        <UploadFile key={file.jobId} file={file}>
          <CancelFileButton jobId={file.jobId} />
        </UploadFile>
      ))}
    </section>
  );
}
