import EmptyState from "@/components/shared/empty-state";
import { CloudOff } from "lucide-react";

export default function OfflineFilesEmptyState() {
  return (
    <div className="flex grow flex-col items-center justify-center">
      <EmptyState
        icon={<CloudOff />}
        tone="brand"
        title="No offline files yet"
        description="Right-click a file and choose Make available offline to open it here without an internet connection."
      />
    </div>
  );
}
