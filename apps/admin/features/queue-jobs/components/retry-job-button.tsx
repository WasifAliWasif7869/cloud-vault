"use client";

import { Button } from "@cloudvault/ui/components/button";
import { RotateCcwIcon } from "lucide-react";
import { toast } from "sonner";
import { useRetryJob } from "../hooks/use-job-action";

export default function RetryJobButton({ jobId }: { jobId: string }) {
  const { mutate, isPending } = useRetryJob(jobId);

  return (
    <Button
      type="button"
      variant="ghost"
      size="xs"
      disabled={isPending}
      aria-label={`Retry job ${jobId}`}
      onClick={() =>
        mutate(undefined, {
          onSuccess: (response) => toast.success(response.data.message),
        })
      }
    >
      <RotateCcwIcon />
      Retry
    </Button>
  );
}
