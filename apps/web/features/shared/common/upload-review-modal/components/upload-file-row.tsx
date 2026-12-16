import { Button } from "@cloudvault/ui/components/button";
import { formatBytes } from "@/lib/format";
import { FileIcon, XIcon } from "lucide-react";

export default function UploadFileRow({
  file,
  onRemove,
}: {
  file: File;
  onRemove: () => void;
}) {
  return (
    <li className="flex items-center gap-2.5 px-3 py-1.5">
      <FileIcon className="size-4 shrink-0 text-muted-foreground" />
      <span
        title={file.name}
        className="min-w-0 flex-1 truncate text-sm text-foreground-strong"
      >
        {file.name}
      </span>
      <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
        {formatBytes(file.size)}
      </span>
      <Button
        type="button"
        size="icon-sm"
        variant="ghost"
        aria-label={`Remove ${file.name}`}
        onClick={onRemove}
      >
        <XIcon />
      </Button>
    </li>
  );
}
