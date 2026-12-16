"use client";

import { useState } from "react";
import { LogOut } from "lucide-react";

import GenericAlertDialog from "@/components/shared/generic-alert-dialog";
import { Button } from "@cloudvault/ui/components/button";
import { useLogout } from "@/hooks/use-logout";

export default function SignOut() {
  const [open, setOpen] = useState(false);
  const { mutate: logout, isPending } = useLogout();

  return (
    <>
      <Button
        type="button"
        onClick={() => setOpen(true)}
        disabled={isPending}
        size="lg"
        variant="hover-destructive"
        className="w-full justify-start px-2.5"
      >
        <LogOut />
        <span>Sign out</span>
      </Button>
      <GenericAlertDialog
        open={open}
        onOpenChange={setOpen}
        title="Sign out?"
        description="You'll need to sign in again to access your account."
        confirmLabel="Sign out"
        pendingLabel="Signing out…"
        confirmVariant="destructive"
        onConfirm={() => logout()}
        isPending={isPending}
      />
    </>
  );
}
