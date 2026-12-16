"use client";

import Loader from "@/components/shared/loader";
import { Button } from "@cloudvault/ui/components/button";
import { useSubscription } from "@/hooks/use-subscription";
import { RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { useResumeSubscription } from "../../hooks/use-resume-subscription";
import { isSubscriptionCancelling } from "../../lib/subscription";

export default function ResumeSubscriptionButton() {
  const { subscription } = useSubscription();
  const { mutate, isPending } = useResumeSubscription();

  function handleResume() {
    mutate(undefined, {
      onSuccess: () => toast.success("Your subscription has been resumed."),
    });
  }

  if (isSubscriptionCancelling(subscription)) {
    return (
      <Button
        variant="brand"
        onClick={handleResume}
        disabled={isPending}
        aria-busy={isPending || undefined}
      >
        {isPending ? <Loader className="grow-0" /> : <RotateCcw />}
        Resume subscription
      </Button>
    );
  }

  return null;
}
