"use client";

import { MonitorSmartphoneIcon } from "lucide-react";
import IconChip from "@/components/shared/icon-chip";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@cloudvault/ui/components/dialog";
import { useSessionLimit } from "@/stores/use-session-limit";
import { useCancelSignIn } from "../../hooks/use-cancel-sign-in";
import SessionLimitForm from "./session-limit-form";

export default function SessionLimitModal() {
  const isOpen = useSessionLimit((state) => state.isOpen);
  const { mutate: cancelSignIn } = useCancelSignIn();

  function handleOpenChange(next: boolean) {
    if (!next) cancelSignIn();
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader className="items-start gap-3">
          <IconChip tone="warning">
            <MonitorSmartphoneIcon />
          </IconChip>
          <DialogTitle>You&apos;re signed in on too many devices</DialogTitle>
          <DialogDescription>
            Sign out of a device to continue here, or cancel this sign-in.
          </DialogDescription>
        </DialogHeader>

        <SessionLimitForm />
      </DialogContent>
    </Dialog>
  );
}
