"use client";

import GenericAlertDialog from "@/components/shared/generic-alert-dialog";
import { Button } from "@cloudvault/ui/components/button";
import { LogOut } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useGetSessions } from "../../hooks/use-get-sessions";
import { useRevokeAllSessions } from "../../hooks/use-revoke-all-sessions";
import { getOtherSessions } from "../../lib/sessions";

export default function RevokeAllSessionsButton() {
  const [open, setOpen] = useState(false);
  const { data } = useGetSessions();
  const { mutate, isPending } = useRevokeAllSessions();

  const otherSessions = getOtherSessions(data?.sessions);

  if (otherSessions.length === 0) return null;

  function onConfirm() {
    mutate(undefined, {
      onSuccess: () => {
        toast.success("All other devices have been signed out.");
        setOpen(false);
      },
    });
  }

  return (
    <>
      <Button
        type="button"
        variant="outline"
        className="self-start"
        onClick={() => setOpen(true)}
        disabled={isPending}
      >
        <LogOut />
        Sign out all other devices
      </Button>
      <GenericAlertDialog
        open={open}
        onOpenChange={setOpen}
        title={
          otherSessions.length === 1
            ? "Sign out 1 other device?"
            : `Sign out ${otherSessions.length} other devices?`
        }
        description="You'll stay signed in on this device. Every other device will need to sign in again."
        confirmLabel="Sign out all"
        pendingLabel="Signing out…"
        confirmVariant="destructive"
        onConfirm={onConfirm}
        isPending={isPending}
      />
    </>
  );
}
