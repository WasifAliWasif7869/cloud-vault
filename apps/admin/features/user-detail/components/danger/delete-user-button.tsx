"use client";

import { Button } from "@cloudvault/ui/components/button";
import { Trash2Icon } from "lucide-react";
import { useState } from "react";
import Hint from "@/components/shared/hint";
import { useIsSelf } from "../../hooks/use-is-self";
import { useUserDetail } from "../../hooks/use-user-detail";
import DeleteUserDialog from "./delete-user-dialog";

export default function DeleteUserButton() {
  const [open, setOpen] = useState(false);
  const { data } = useUserDetail();
  const isSelf = useIsSelf();
  const blockedReason = isSelf
    ? "Delete your own account from Account Settings instead"
    : data?.user.role === "admin"
      ? "Remove this person's admin role before deleting the account"
      : null;

  const button = (
    <Button
      type="button"
      variant="destructive"
      size="sm"
      disabled={!!blockedReason}
      onClick={() => setOpen(true)}
    >
      <Trash2Icon />
      Delete account
    </Button>
  );

  return (
    <>
      {blockedReason ? (
        <Hint label={blockedReason}>
          <span className="inline-flex">{button}</span>
        </Hint>
      ) : (
        button
      )}
      {open && <DeleteUserDialog open={open} setOpen={setOpen} />}
    </>
  );
}
