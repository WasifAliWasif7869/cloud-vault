"use client";

import { Skeleton } from "@cloudvault/ui/components/skeleton";
import { formatBytes } from "@/lib/format";
import { Clapperboard, Copy, Trash2 } from "lucide-react";
import { useStorageBreakdown } from "../hooks/use-storage-breakdown";
import { formatDuration } from "../lib/analytics";
import StatTile from "./stat-tile";

const TILE_GRID = "grid gap-3 sm:grid-cols-3";

export default function VaultInsights() {
  const { data, isPending } = useStorageBreakdown();

  if (isPending || !data) {
    return (
      <div className={TILE_GRID}>
        {Array.from({ length: 3 }, (_, index) => (
          <Skeleton key={index} className="h-28 rounded-xl" />
        ))}
      </div>
    );
  }

  return (
    <div className={TILE_GRID}>
      <StatTile
        label="Deduplicated"
        value={formatBytes(data.dedup.savedBytes)}
        hint={`${data.dedup.groups} file${data.dedup.groups === 1 ? "" : "s"} stored once, referenced more`}
        icon={Copy}
      />
      <StatTile
        label="In trash"
        value={formatBytes(data.trash.bytes)}
        hint={`${data.trash.files} file${data.trash.files === 1 ? "" : "s"} still counting against your quota`}
        icon={Trash2}
      />
      <StatTile
        label="Media runtime"
        value={formatDuration(data.media.durationSeconds)}
        hint={`across ${data.media.files} playable file${data.media.files === 1 ? "" : "s"}`}
        icon={Clapperboard}
      />
    </div>
  );
}
