import { useUploadStore } from "@/stores/use-upload-store";
import { CancelFileButton } from "../cta/cancel-file-button";
import { UploadGroupHeader } from "../header/upload-group-header";
import { UploadFile } from "../upload-file";

export function VerifyingFiles() {
  const files = useUploadStore((s) => s.files);
  console.log(files);
  const verifying = files.filter((f) => f.status === "hashing");
  if (verifying.length === 0) return null;

  return (
    <section>
      <UploadGroupHeader>Verifying ({verifying.length})</UploadGroupHeader>
      {/* {verifying.map((file) => (
        <UploadFile key={file.id} file={file}>
          <CancelFileButton jobId={file.id} />
        </UploadFile>
      ))} */}
    </section>
  );
}
