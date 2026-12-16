"use client";

import { MegaphoneIcon } from "lucide-react";
import { toast } from "sonner";
import GenericAlertDialog from "@/components/shared/generic-alert-dialog";
import { useSendBroadcast } from "../hooks/use-send-broadcast";
import { AUDIENCE_LABEL } from "../lib/broadcasts";
import type { BroadcastFormValues } from "../schemas/broadcast.schema";

export default function ConfirmBroadcastDialog({
  broadcast,
  onClose,
  onSent,
}: {
  broadcast: BroadcastFormValues;
  onClose: () => void;
  onSent: () => void;
}) {
  const { mutate, isPending } = useSendBroadcast();
  const audience = AUDIENCE_LABEL[broadcast.audience];

  return (
    <GenericAlertDialog
      open
      onOpenChange={(open) => !open && !isPending && onClose()}
      icon={<MegaphoneIcon />}
      title={`Send to ${audience.toLowerCase()}?`}
      description={`"${broadcast.title}" goes out right away to ${audience.toLowerCase()}, except suspended accounts. It can't be recalled.`}
      confirmLabel="Send broadcast"
      pendingLabel="Sending…"
      onConfirm={() =>
        mutate(broadcast, {
          onSuccess: ({ recipients }) => {
            toast.success(
              `Sent to ${recipients.toLocaleString("en-US")} ${recipients === 1 ? "person" : "people"}.`,
            );
            onSent();
          },
        })
      }
      isPending={isPending}
    />
  );
}
