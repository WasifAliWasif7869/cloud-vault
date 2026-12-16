"use client";

import Loader from "@/components/shared/loader";
import { Button } from "@cloudvault/ui/components/button";
import { useSubscription } from "@/hooks/use-subscription";
import { Pencil } from "lucide-react";
import dynamic from "next/dynamic";
import { useState } from "react";
import { useCreateSetupIntent } from "../../hooks/use-create-setup-intent";
import { hasLiveSubscription } from "../../lib/subscription";
import Hint from "@/components/shared/hint";

const UpdatePaymentMethodModal = dynamic(
  () => import("./update-payment-method-modal"),
  {
    ssr: false,
  },
);

export default function UpdatePaymentMethodButton() {
  const { subscription } = useSubscription();
  const { mutate, isPending } = useCreateSetupIntent();
  const [clientSecret, setClientSecret] = useState<string | null>(null);

  if (!hasLiveSubscription(subscription)) return null;

  function handleClick() {
    mutate(undefined, {
      onSuccess: (response) => setClientSecret(response.clientSecret),
    });
  }

  return (
    <>
      <Hint label="Edit payment method">
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={handleClick}
          disabled={isPending}
          aria-busy={isPending || undefined}
          aria-label="Edit payment method"
        >
          {isPending ? <Loader className="grow-0" /> : <Pencil />}
        </Button>
      </Hint>
      {clientSecret && (
        <UpdatePaymentMethodModal
          clientSecret={clientSecret}
          open
          setOpen={(next) => !next && setClientSecret(null)}
        />
      )}
    </>
  );
}
