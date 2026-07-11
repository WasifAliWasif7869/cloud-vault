import { useUploadStore } from "@/stores/use-upload-store";
import { RemoveFileButton } from "../cta/remove-file-button";
import { UploadGroupHeader } from "../header/upload-group-header";
import { UploadFile } from "../upload-file";

export function ErroredFiles() {
  const files = useUploadStore((s) => s.files);
  const errored = files.filter(
    (f) => f.status === "error" || f.status === "failed",
  );

  if (errored.length === 0) return null;

  return (
    <section>
      <UploadGroupHeader>Failed ({errored.length})</UploadGroupHeader>
      {errored.map((file) => (
        <UploadFile key={file.id} file={file}>
          <RemoveFileButton id={file.id} />
        </UploadFile>
      ))}
    </section>
  );
}
