"use client";

import { Button } from "@cloudvault/ui/components/button";
import { RotateCcwIcon } from "lucide-react";
import { toast } from "sonner";
import { useQueue } from "../hooks/use-queue";
import { useRetryFailedJobs } from "../hooks/use-retry-failed-jobs";

export default function RetryFailedButton({ name }: { name: string }) {
  const { queue } = useQueue(name);
  const { mutate, isPending } = useRetryFailedJobs(name);
  const failed = queue?.counts.failed ?? 0;

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      disabled={isPending || failed === 0}
      aria-label={`Retry all failed jobs in ${queue?.label ?? name}`}
      onClick={() =>
        mutate(undefined, {
          onSuccess: (response) => toast.success(response.data.message),
        })
      }
    >
      <RotateCcwIcon />
      Retry failed
    </Button>
  );
}
