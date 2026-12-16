"use client";

import { Button } from "@cloudvault/ui/components/button";
import { UserCheckIcon } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import GenericAlertDialog from "@/components/shared/generic-alert-dialog";
import { useUserAction } from "../../hooks/use-user-action";
import { useUserDetail } from "../../hooks/use-user-detail";

export default function UnsuspendUserButton() {
  const [open, setOpen] = useState(false);
  const { data } = useUserDetail();
  const { mutate, isPending } = useUserAction("unsuspend");

  return (
    <>
      <Button type="button" variant="outline" size="sm" onClick={() => setOpen(true)}>
        <UserCheckIcon />
        Restore account
      </Button>
      <GenericAlertDialog
        open={open}
        onOpenChange={setOpen}
        icon={<UserCheckIcon />}
        title={`Restore ${data?.user.name}?`}
        description="They'll be able to sign in again right away."
        confirmLabel="Restore account"
        pendingLabel="Restoring…"
        onConfirm={() =>
          mutate(undefined, {
            onSuccess: () => {
              setOpen(false);
              toast.success("Account restored.");
            },
          })
        }
        isPending={isPending}
      />
    </>
  );
}
