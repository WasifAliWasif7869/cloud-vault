import { formatBytes } from "@/lib/format";
import { useSortedOfflineFiles } from "../hooks/use-sorted-offline-files";
import { useStorageEstimate } from "../hooks/use-storage-estimate";

export default function Header() {
  const files = useSortedOfflineFiles();
  const { data: estimate } = useStorageEstimate();
  const savedBytes = files.reduce((sum, file) => sum + file.bytes, 0);
  const available =
    estimate?.quota !== undefined && estimate.usage !== undefined
      ? estimate.quota - estimate.usage
      : null;

  return (
    <div className="section-header gap-2 text-sm text-muted-foreground">
      <span className="text-foreground-strong">
        {files.length} {files.length === 1 ? "file" : "files"} ·{" "}
        {formatBytes(savedBytes)} on this device
      </span>
      {available !== null && (
        <span className="ml-auto">{formatBytes(available)} free</span>
      )}
    </div>
  );
}
