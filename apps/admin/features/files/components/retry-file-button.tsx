"use client";

import { Button } from "@cloudvault/ui/components/button";
import { RotateCcwIcon } from "lucide-react";
import { toast } from "sonner";
import { useRetryFile } from "../hooks/use-retry-file";
import type { FailedFile } from "../lib/files";

export default function RetryFileButton({ file }: { file: FailedFile }) {
  const { mutate, isPending } = useRetryFile();
  if (!file.owner) return null;
  const userId = file.owner.id;

  return (
    <Button
      type="button"
      variant="outline"
      size="xs"
      disabled={isPending}
      aria-label={`Retry processing ${file.name}`}
      onClick={() =>
        mutate(
          { documentId: file.documentId, userId },
          { onSuccess: (response) => toast.success(response.data.message) },
        )
      }
    >
      <RotateCcwIcon />
      {isPending ? "Retrying…" : "Retry"}
    </Button>
  );
}
