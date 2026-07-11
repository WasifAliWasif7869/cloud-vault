import { useUploadStore } from "@/stores/use-upload-store";
import { CloudUpload } from "lucide-react";
import { ClearCompletedButton } from "./clear-completed-button";

export function UploadManagerHeader() {
  const files = useUploadStore((s) => s.files);
  const verifying = files.filter((f) => f.status === "hashing").length;
  const uploading = files.filter((f) => f.status === "uploading").length;
  const paused = files.filter((f) => f.status === "paused").length;

  return (
    <div className="flex items-center gap-3 border-b border-white/10 px-3 py-3">
      <div className="grid size-11 shrink-0 place-items-center rounded-xl bg-white/5 text-primary">
        <CloudUpload className="size-6" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-foreground-strong">
          Upload Manager
        </p>
        <p className="text-xs text-muted-foreground">
          {verifying} verifying, {uploading} uploading, {paused} paused
        </p>
      </div>
      <div className="flex items-center gap-1">
        <ClearCompletedButton />
      </div>
    </div>
  );
}
