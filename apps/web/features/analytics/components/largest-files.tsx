"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@cloudvault/ui/components/card";
import { Skeleton } from "@cloudvault/ui/components/skeleton";
import { formatBytes } from "@/lib/format";
import { useStorageBreakdown } from "../hooks/use-storage-breakdown";
import { CATEGORY_COLOR } from "../lib/analytics";
import AnalyticsEmptyState from "./analytics-empty-state";

const categoryOf = (mimeType: string) => {
  if (/^image\//i.test(mimeType)) return "image" as const;
  if (/^video\//i.test(mimeType)) return "video" as const;
  if (/^audio\//i.test(mimeType)) return "audio" as const;
  if (/zip|rar|7z|tar|gzip|compressed/i.test(mimeType))
    return "archive" as const;
  return "document" as const;
};

export default function LargestFiles() {
  const { data, isPending } = useStorageBreakdown();

  return (
    <Card className="gap-0">
      <CardHeader>
        <CardTitle>Largest files</CardTitle>
        <CardDescription>The ten files taking the most space.</CardDescription>
      </CardHeader>
      <CardContent>
        {isPending || !data ? (
          <Skeleton className="h-64 w-full rounded-lg" />
        ) : data.largestFiles.length === 0 ? (
          <AnalyticsEmptyState message="No stored files yet." />
        ) : (
          <ul className="flex flex-col">
            {data.largestFiles.map((file) => (
              <li
                key={file.documentId}
                className="flex items-center gap-3 border-b border-border py-2.5 last:border-b-0"
              >
                <span
                  className="size-2 shrink-0 rounded-full"
                  style={{
                    background: CATEGORY_COLOR[categoryOf(file.mimeType ?? "")],
                  }}
                />
                <span
                  className="min-w-0 flex-1 truncate text-sm"
                  title={file.name}
                >
                  {file.name}
                </span>
                {file.trashed && (
                  <span className="shrink-0 text-xs text-muted-foreground">
                    in trash
                  </span>
                )}
                <span className="shrink-0 text-sm tabular-nums text-foreground-strong">
                  {formatBytes(file.size)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
