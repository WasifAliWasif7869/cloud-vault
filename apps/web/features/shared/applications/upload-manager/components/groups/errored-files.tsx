import { useFileStore } from "@/stores/use-file-store";
import { RemoveFileButton } from "../cta/remove-file-button";
import { UploadGroupHeader } from "../header/upload-group-header";
import { UploadFile } from "../upload-file";

export function ErroredFiles() {
  const files = useFileStore((s) => s.files);
  const errored = files.filter((f) => f.status === "error");

  if (errored.length === 0) return null;

  return (
    <section>
      <UploadGroupHeader>Failed ({errored.length})</UploadGroupHeader>
      {errored.map((file) => (
        <UploadFile key={file.jobId} file={file}>
          <RemoveFileButton jobId={file.jobId} />
        </UploadFile>
      ))}
    </section>
  );
}
