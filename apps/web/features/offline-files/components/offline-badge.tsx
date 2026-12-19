import { useOfflineFiles } from "@/stores/use-offline-files";
import { CircleCheck, Loader2 } from "lucide-react";
import { savePercent } from "../lib/offline-format";

export default function OfflineBadge({
  documentId,
  className,
}: {
  documentId: string;
  className?: string;
}) {
  const isSaved = useOfflineFiles((state) => !!state.files[documentId]);
  const progress = useOfflineFiles((state) => state.saving[documentId]);

  if (progress) {
    const label = `Saving offline, ${savePercent(progress)}%`;
    return (
      <span role="status" aria-label={label} title={label} className={className}>
        <Loader2 className="size-3.5 animate-spin text-info-text" />
      </span>
    );
  }

  if (!isSaved) return null;

  return (
    <span
      role="img"
      aria-label="Available offline"
      title="Available offline"
      className={className}
    >
      <CircleCheck className="size-3.5 text-success-text" />
    </span>
  );
}
