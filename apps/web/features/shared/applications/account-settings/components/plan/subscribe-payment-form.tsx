"use client";

import Loader from "@/components/shared/loader";
import { Button } from "@cloudvault/ui/components/button";
import { DialogClose } from "@cloudvault/ui/components/dialog";
import { UserFacingError } from "@/lib/errors";
import {
  PaymentElement,
  useElements,
  useStripe,
} from "@stripe/react-stripe-js";
import { CreditCard } from "lucide-react";
import { useState, type FormEvent } from "react";
import { useErrorBoundary } from "react-error-boundary";
import { toast } from "sonner";
import { useConfirmSubscription } from "../../hooks/use-confirm-subscription";
import { PAYMENT_LOAD_ERROR_MESSAGE } from "../../lib/plan-config";
import PaymentFormSkeleton from "../payment-form-skeleton";

export default function SubscribePaymentForm({
  onPaid,
}: {
  onPaid: () => void;
}) {
  const stripe = useStripe();
  const elements = useElements();
  const { mutate, isPending } = useConfirmSubscription();
  const { showBoundary } = useErrorBoundary();
  const [isReady, setIsReady] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!stripe || !elements) return;

    mutate(
      { stripe, elements },
      {
        onSuccess: onPaid,
        onError: (error) => toast.error(error.message),
      },
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      <div>
        {!isReady && <PaymentFormSkeleton />}
        <div
          data-loading={!isReady || undefined}
          className="data-loading:h-0 data-loading:overflow-hidden"
        >
          <PaymentElement
            options={{ layout: "tabs" }}
            onReady={() => setIsReady(true)}
            onLoadError={({ error }) =>
              showBoundary(
                new UserFacingError(
                  error.message ?? PAYMENT_LOAD_ERROR_MESSAGE,
                ),
              )
            }
          />
        </div>
      </div>
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <DialogClose
          render={<Button variant="ghost" type="button" />}
          disabled={isPending}
        >
          Cancel
        </DialogClose>
        <Button
          type="submit"
          variant="brand"
          disabled={!stripe || !elements || !isReady || isPending}
          aria-busy={isPending || undefined}
        >
          {isPending ? <Loader className="grow-0" /> : <CreditCard />}
          Confirm payment
        </Button>
      </div>
    </form>
  );
}
