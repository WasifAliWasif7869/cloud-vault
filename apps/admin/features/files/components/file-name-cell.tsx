import type { AdminFile } from "../lib/files";

export default function FileNameCell({ file }: { file: AdminFile }) {
  return (
    <div className="flex min-w-0 flex-col leading-tight">
      <span className="truncate font-medium text-foreground-strong" title={file.name}>
        {file.name}
      </span>
      <span className="truncate text-xs text-muted-foreground">
        {file.mimeType ?? "Unknown type"}
      </span>
    </div>
  );
}
