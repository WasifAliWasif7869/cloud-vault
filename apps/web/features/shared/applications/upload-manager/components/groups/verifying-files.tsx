import { useUploadStore } from "@/stores/use-upload-store";
import { CancelFileButton, UploadGroupHeader } from "../common";
import { UploadFile } from "../upload-file";

export function VerifyingFiles() {
  const files = useUploadStore((s) => s.files);
  const verifying = files.filter((f) => f.status === "hashing");

  if (verifying.length === 0) return null;

  return (
    <section>
      <UploadGroupHeader>Verifying ({verifying.length})</UploadGroupHeader>
      {verifying.map((file) => (
        <UploadFile key={file.id} file={file}>
          <CancelFileButton id={file.id} />
        </UploadFile>
      ))}
    </section>
  );
}
