"use client";

import { Button } from "@cloudvault/ui/components/button";
import { Trash2Icon } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import GenericAlertDialog from "@/components/shared/generic-alert-dialog";
import { useRemoveJob } from "../hooks/use-job-action";

export default function RemoveJobButton({ jobId }: { jobId: string }) {
  const [open, setOpen] = useState(false);
  const { mutate, isPending } = useRemoveJob(jobId);

  return (
    <>
      <Button
        type="button"
        variant="hover-destructive"
        size="xs"
        aria-label={`Remove job ${jobId}`}
        onClick={() => setOpen(true)}
      >
        <Trash2Icon />
        Remove
      </Button>
      <GenericAlertDialog
        open={open}
        onOpenChange={setOpen}
        icon={<Trash2Icon />}
        title={`Remove job ${jobId}?`}
        description="The job and its history are deleted from the queue. This can't be undone."
        confirmLabel="Remove job"
        pendingLabel="Removing…"
        confirmVariant="destructive"
        onConfirm={() =>
          mutate(undefined, {
            onSuccess: (response) => {
              setOpen(false);
              toast.success(response.data.message);
            },
          })
        }
        isPending={isPending}
      />
    </>
  );
}
