import { formatBytes } from "@/lib/format";
import { CloudIcon, FileTextIcon } from "lucide-react";
import type { PropsWithChildren } from "react";

export default function AttachmentChip({
  name,
  size,
  source,
  truncated,
  children,
}: PropsWithChildren<{
  name: string;
  size: number;
  source: "cloudvault" | "upload";
  truncated?: boolean;
}>) {
  const Icon = source === "cloudvault" ? CloudIcon : FileTextIcon;

  return (
    <li className="flex max-w-64 items-center gap-2 rounded-lg border border-border bg-card py-1.5 pr-1.5 pl-2.5 text-xs">
      <Icon className="size-3.5 shrink-0 text-primary-text" />
      <span className="flex min-w-0 flex-col">
        <span
          className="truncate font-medium text-foreground-strong"
          title={name}
        >
          {name}
        </span>
        <span className="text-muted-foreground tabular-nums">
          {formatBytes(size)}
          {truncated ? " · partially read" : ""}
        </span>
      </span>
      {children}
    </li>
  );
}
