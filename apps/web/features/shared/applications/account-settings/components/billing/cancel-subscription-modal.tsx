"use client";

import IconChip from "@/components/shared/icon-chip";
import Loader from "@/components/shared/loader";
import { Button } from "@cloudvault/ui/components/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@cloudvault/ui/components/dialog";
import { CircleSlash } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useCancelSubscription } from "../../hooks/use-cancel-subscription";
import { CANCEL_OPTIONS, type ExpireOn } from "../../lib/plan-config";

export default function CancelSubscriptionModal({
  open,
  setOpen,
}: {
  open: boolean;
  setOpen: (value: boolean) => void;
}) {
  const [expireOn, setExpireOn] = useState<ExpireOn>("endOfPeriod");
  const { mutate, isPending } = useCancelSubscription();

  function onConfirm() {
    mutate(expireOn, {
      onSuccess: () => {
        toast.success(
          expireOn === "now"
            ? "Your subscription has been cancelled."
            : "Your subscription will end at the close of this period.",
        );
        setOpen(false);
      },
    });
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="sm:max-w-[min(32rem,calc(100%-2rem))]">
        <DialogHeader className="flex-row items-center gap-3 pe-8">
          <IconChip tone="destructive">
            <CircleSlash />
          </IconChip>
          <DialogTitle>Cancel subscription</DialogTitle>
        </DialogHeader>

        <div role="radiogroup" className="flex flex-col gap-2">
          {CANCEL_OPTIONS.map((option) => (
            <button
              key={option.expireOn}
              type="button"
              role="radio"
              aria-checked={option.expireOn === expireOn}
              onClick={() => setExpireOn(option.expireOn)}
              disabled={isPending}
              data-selected={option.expireOn === expireOn || undefined}
              className="flex cursor-pointer flex-col gap-1 rounded-lg border border-border bg-muted/40 p-3 text-start transition-colors hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50 data-selected:border-primary/50 data-selected:bg-primary/10"
            >
              <span className="text-sm font-medium text-foreground-strong">
                {option.title}
              </span>
              <span className="text-xs text-pretty text-muted-foreground">
                {option.description}
              </span>
            </button>
          ))}
        </div>

        <DialogFooter>
          <DialogClose render={<Button variant="ghost" />} disabled={isPending}>
            Keep my plan
          </DialogClose>
          <Button
            variant="destructive"
            disabled={isPending}
            onClick={onConfirm}
          >
            {isPending ? <Loader className="grow-0" /> : <CircleSlash />}
            {expireOn === "now" ? "Cancel now" : "Cancel at period end"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
