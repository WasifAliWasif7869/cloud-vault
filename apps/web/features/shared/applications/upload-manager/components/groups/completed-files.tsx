import { useUploadStore } from "@/stores/use-upload-store";
import { RemoveFileButton, UploadGroupHeader } from "../common";
import { UploadFile } from "../upload-file";

export function CompletedFiles() {
  const files = useUploadStore((s) => s.files);
  const completed = files.filter((f) => f.status === "completed");

  if (completed.length === 0) return null;

  return (
    <section>
      <UploadGroupHeader>Completed ({completed.length})</UploadGroupHeader>
      {completed.map((file) => (
        <UploadFile key={file.id} file={file}>
          <RemoveFileButton id={file.id} />
        </UploadFile>
      ))}
    </section>
  );
}
