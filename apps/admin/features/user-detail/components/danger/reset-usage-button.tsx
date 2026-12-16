"use client";

import { Button } from "@cloudvault/ui/components/button";
import { RotateCcwIcon } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import GenericAlertDialog from "@/components/shared/generic-alert-dialog";
import { useUserAction } from "../../hooks/use-user-action";
import { useUserDetail } from "../../hooks/use-user-detail";

export default function ResetUsageButton() {
  const [open, setOpen] = useState(false);
  const { data } = useUserDetail();
  const { mutate, isPending } = useUserAction("reset-usage");
  const hasUsage = Object.values(data?.usageToday ?? {}).some(
    (count) => count > 0,
  );

  return (
    <>
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={!hasUsage}
        onClick={() => setOpen(true)}
      >
        <RotateCcwIcon />
        Reset usage
      </Button>
      <GenericAlertDialog
        open={open}
        onOpenChange={setOpen}
        icon={<RotateCcwIcon />}
        title="Reset today's usage?"
        description={`${data?.user.name} gets their full daily allowance back until midnight UTC.`}
        confirmLabel="Reset usage"
        pendingLabel="Resetting…"
        onConfirm={() =>
          mutate(undefined, {
            onSuccess: () => {
              setOpen(false);
              toast.success("Today's usage was reset.");
            },
          })
        }
        isPending={isPending}
      />
    </>
  );
}
