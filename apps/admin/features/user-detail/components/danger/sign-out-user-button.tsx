"use client";

import { Button } from "@cloudvault/ui/components/button";
import { LogOutIcon } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import GenericAlertDialog from "@/components/shared/generic-alert-dialog";
import Hint from "@/components/shared/hint";
import { useIsSelf } from "../../hooks/use-is-self";
import { useUserAction } from "../../hooks/use-user-action";
import { useUserDetail } from "../../hooks/use-user-detail";

export default function SignOutUserButton() {
  const [open, setOpen] = useState(false);
  const { data } = useUserDetail();
  const isSelf = useIsSelf();
  const { mutate, isPending } = useUserAction("sign-out");
  const sessionCount = data?.sessions.length ?? 0;

  const button = (
    <Button
      type="button"
      variant="outline"
      size="sm"
      disabled={isSelf || sessionCount === 0}
      onClick={() => setOpen(true)}
    >
      <LogOutIcon />
      Sign out everywhere
    </Button>
  );

  return (
    <>
      {isSelf ? (
        <Hint label="Manage your own devices from Account Settings">
          <span className="inline-flex">{button}</span>
        </Hint>
      ) : (
        button
      )}
      <GenericAlertDialog
        open={open}
        onOpenChange={setOpen}
        icon={<LogOutIcon />}
        title={`Sign ${data?.user.name} out everywhere?`}
        description={`This ends ${sessionCount} ${sessionCount === 1 ? "session" : "sessions"}.`}
        confirmLabel="Sign out everywhere"
        pendingLabel="Signing out…"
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
