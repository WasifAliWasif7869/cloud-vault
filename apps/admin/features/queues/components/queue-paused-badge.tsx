import { Badge } from "@cloudvault/ui/components/badge";
import { PauseIcon } from "lucide-react";

export default function QueuePausedBadge({ paused }: { paused: boolean }) {
  if (!paused) return null;

  return (
    <Badge variant="warning">
      <PauseIcon data-icon="inline-start" />
      Paused
    </Badge>
  );
}
