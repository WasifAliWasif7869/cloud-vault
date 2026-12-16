"use client";

import IconChip from "@/components/shared/icon-chip";
import Loader from "@/components/shared/loader";
import { Button } from "@cloudvault/ui/components/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@cloudvault/ui/components/dialog";
import { ArrowLeftRight } from "lucide-react";
import type { PreviewSubscriptionApiResponse } from "../../hooks/use-preview-subscription";
import { formatMinorAmount } from "@/lib/format";
import ProrationBreakdown from "./proration-breakdown";

interface SwitchPlanModalProps {
  preview: PreviewSubscriptionApiResponse;
  open: boolean;
  setOpen: (open: boolean) => void;
  onConfirm: () => void;
  isConfirming: boolean;
}

export default function SwitchPlanModal({
  preview,
  open,
  setOpen,
  onConfirm,
  isConfirming,
}: SwitchPlanModalProps) {
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="flex max-h-[90svh] flex-col overflow-y-auto sm:max-w-[min(36rem,calc(100%-2rem))]">
        <DialogHeader className="flex-row items-center gap-3 pe-8">
          <IconChip tone="brand">
            <ArrowLeftRight />
          </IconChip>
          <div className="flex flex-col gap-1">
            <DialogTitle>Switch to {preview.plan.name}</DialogTitle>
            <DialogDescription>
              You are on {preview.currentPlan.name} today.
              {preview.isProrated
                ? " We take off whatever it still has left and charge only the difference."
                : " Here is what you pay to switch."}
            </DialogDescription>
          </div>
        </DialogHeader>

        <ProrationBreakdown preview={preview} />

        <DialogFooter>
          <DialogClose
            render={<Button variant="ghost" />}
            disabled={isConfirming}
          >
            Cancel
          </DialogClose>
          <Button
            variant="brand"
            onClick={onConfirm}
            disabled={isConfirming}
            aria-busy={isConfirming || undefined}
          >
            {isConfirming && <Loader className="grow-0" />}
            {preview.amountDue > 0
              ? `Confirm and pay ${formatMinorAmount(preview.amountDue, preview.currency)}`
              : "Confirm switch"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
