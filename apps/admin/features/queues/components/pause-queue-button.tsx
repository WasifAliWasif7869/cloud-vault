"use client";

import { Button } from "@cloudvault/ui/components/button";
import { PauseIcon, PlayIcon } from "lucide-react";
import { toast } from "sonner";
import { usePauseQueue } from "../hooks/use-pause-queue";
import { useQueue } from "../hooks/use-queue";

export default function PauseQueueButton({ name }: { name: string }) {
  const { queue } = useQueue(name);
  const { mutate, isPending } = usePauseQueue(name);
  if (!queue) return null;
  const nextPaused = !queue.paused;

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      disabled={isPending}
      aria-label={`${nextPaused ? "Pause" : "Resume"} ${queue.label}`}
      onClick={() =>
        mutate(nextPaused, {
          onSuccess: (response) => toast.success(response.data.message),
        })
      }
    >
      {nextPaused ? <PauseIcon /> : <PlayIcon />}
      {nextPaused ? "Pause" : "Resume"}
    </Button>
  );
}
