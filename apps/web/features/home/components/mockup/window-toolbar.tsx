import { FolderPlus, Grid2x2, Upload } from "lucide-react";

export default function WindowToolbar() {
  return (
    <div className="bg-surface-2 flex h-8 shrink-0 items-center gap-2 border-b px-2 text-[10px] text-foreground">
      <span className="flex items-center gap-1 rounded-md px-1.5 py-1">
        <FolderPlus className="size-3" />
        New folder
      </span>
      <span className="flex items-center gap-1 rounded-md px-1.5 py-1">
        <Upload className="size-3" />
        Upload
      </span>
      <span className="ms-auto flex items-center gap-1.5 rounded-4xl bg-success-muted px-2 py-0.5 text-[9px] text-success-text">
        Drive connected
      </span>
      <Grid2x2 className="size-3 text-muted-foreground" />
    </div>
  );
}
