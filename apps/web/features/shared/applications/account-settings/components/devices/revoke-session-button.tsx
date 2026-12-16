"use client";

import GenericAlertDialog from "@/components/shared/generic-alert-dialog";
import { Button } from "@cloudvault/ui/components/button";
import { LogOut } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useGetSessions } from "../../hooks/use-get-sessions";
import { useRevokeSession } from "../../hooks/use-revoke-session";

export default function RevokeSessionButton({
  sessionId,
}: {
  sessionId: string;
}) {
  const [open, setOpen] = useState(false);
  const { data } = useGetSessions();
  const { mutate, isPending } = useRevokeSession();

  const session = data?.sessions.find((item) => item.sessionId === sessionId);

  if (!session || session.isCurrentSession) return null;

  function onConfirm() {
    mutate(sessionId, {
      onSuccess: () => {
        toast.success("That device has been signed out.");
        setOpen(false);
      },
    });
  }

  return (
    <>
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => setOpen(true)}
        disabled={isPending}
      >
        <LogOut />
        Sign out
      </Button>
      <GenericAlertDialog
        open={open}
        onOpenChange={setOpen}
        title="Sign out this device?"
        description="This device will need to sign in again to access your account."
        confirmLabel="Sign out"
        pendingLabel="Signing out…"
        confirmVariant="destructive"
        onConfirm={onConfirm}
        isPending={isPending}
      />
    </>
  );
}
