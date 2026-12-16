"use client";

import { Button } from "@cloudvault/ui/components/button";
import { useRetryProcessing } from "@/features/shared/hooks/use-retry-processing";
import { RotateCwIcon } from "lucide-react";
import { useMarkNotification } from "../hooks/use-mark-notification";
import type { AppNotification } from "../lib/notifications";

export default function RetryNotificationButton({
  notification,
}: {
  notification: AppNotification;
}) {
  const { mutate: retry, isPending } = useRetryProcessing();
  const { mutate: markNotification } = useMarkNotification();

  return (
    <Button
      variant="outline"
      size="xs"
      className="self-start"
      disabled={isPending}
      onClick={() =>
        retry(notification.documentId!, {
          onSuccess: () =>
            markNotification({ id: notification.id, read: false }),
        })
      }
    >
      <RotateCwIcon
        data-pending={isPending || undefined}
        className="data-pending:animate-spin"
      />
      {isPending ? "Retrying…" : "Retry"}
    </Button>
  );
}
