"use client";

import { Button } from "@cloudvault/ui/components/button";
import { BanIcon } from "lucide-react";
import { useState } from "react";
import Hint from "@/components/shared/hint";
import { useIsSelf } from "../../hooks/use-is-self";
import { useUserDetail } from "../../hooks/use-user-detail";
import SuspendUserDialog from "./suspend-user-dialog";
import UnsuspendUserButton from "./unsuspend-user-button";

export default function SuspendUserButton() {
  const [open, setOpen] = useState(false);
  const { data } = useUserDetail();
  const isSelf = useIsSelf();

  if (data?.user.suspendedAt) return <UnsuspendUserButton />;

  const button = (
    <Button
      type="button"
      variant="destructive"
      size="sm"
      disabled={isSelf}
      onClick={() => setOpen(true)}
    >
      <BanIcon />
      Suspend
    </Button>
  );

  return (
    <>
      {isSelf ? (
        <Hint label="You can't suspend your own account">
          <span className="inline-flex">{button}</span>
        </Hint>
      ) : (
        button
      )}
      {open && <SuspendUserDialog open={open} setOpen={setOpen} />}
    </>
  );
}
