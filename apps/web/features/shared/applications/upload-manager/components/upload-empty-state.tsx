import { CloudUpload } from "lucide-react";

export function UploadEmptyState() {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-3 px-6 py-10 text-center">
      <div className="grid size-16 place-items-center rounded-2xl bg-white/5">
        <CloudUpload className="size-8 text-muted-foreground" />
      </div>
      <div className="space-y-1">
        <p className="text-sm font-semibold text-foreground-strong">
          No uploads in progress
        </p>
        <p className="max-w-xs text-xs text-muted-foreground">
          Files will appear here once you start uploading them. Use the upload
          button to get started.
        </p>
      </div>
    </div>
  );
}
