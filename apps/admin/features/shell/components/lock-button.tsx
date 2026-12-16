"use client";

import { Button } from "@cloudvault/ui/components/button";
import { LockIcon } from "lucide-react";
import Hint from "@/components/shared/hint";
import { useLockAdminSession } from "../hooks/use-lock-admin-session";

export default function LockButton() {
  const { mutate, isPending } = useLockAdminSession();

  return (
    <Hint label="End admin access on this device. You'll need a new code to come back." side="bottom">
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={() => mutate()}
        disabled={isPending}
      >
        <LockIcon />
        {isPending ? "Locking…" : "Lock"}
      </Button>
    </Hint>
  );
}
