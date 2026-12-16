"use client";

import { Button } from "@cloudvault/ui/components/button";
import { CircleSlash } from "lucide-react";
import dynamic from "next/dynamic";
import { useState } from "react";
import { useSubscription } from "@/hooks/use-subscription";
import {
  isSubscriptionActive,
  isSubscriptionCancelling,
} from "../../lib/subscription";

const CancelSubscriptionModal = dynamic(
  () => import("./cancel-subscription-modal"),
  { ssr: false },
);

export default function CancelSubscriptionButton() {
  const [open, setOpen] = useState(false);
  const { subscription } = useSubscription();

  if (
    isSubscriptionActive(subscription) &&
    !isSubscriptionCancelling(subscription)
  ) {
    return (
      <>
        <Button variant="outline" onClick={() => setOpen(true)}>
          <CircleSlash />
          Cancel subscription
        </Button>
        {open ? (
          <CancelSubscriptionModal open={open} setOpen={setOpen} />
        ) : null}
      </>
    );
  }

  return null;
}
