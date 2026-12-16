"use client";

import Loader from "@/components/shared/loader";
import { Button } from "@cloudvault/ui/components/button";
import { DialogClose } from "@cloudvault/ui/components/dialog";
import { useGetProfile } from "@/hooks/use-get-profile";
import { UserFacingError } from "@/lib/errors";
import {
  PaymentElement,
  useElements,
  useStripe,
} from "@stripe/react-stripe-js";
import { StripePaymentElementOptions } from "@stripe/stripe-js";
import { Check } from "lucide-react";
import { useMemo, useState, type FormEvent } from "react";
import { useErrorBoundary } from "react-error-boundary";
import { toast } from "sonner";
import { useConfirmPaymentMethod } from "../../hooks/use-confirm-payment-method";
import { PAYMENT_LOAD_ERROR_MESSAGE } from "../../lib/plan-config";
import PaymentFormSkeleton from "../payment-form-skeleton";

export default function UpdatePaymentMethodForm({
  onSaved,
}: {
  onSaved: () => void;
}) {
  const { data } = useGetProfile();
  const stripe = useStripe();
  const elements = useElements();
  const { mutate, isPending } = useConfirmPaymentMethod();
  const { showBoundary } = useErrorBoundary();
  const [isReady, setIsReady] = useState(false);

  const name = data?.user.name ?? "";
  const email = data?.user.email ?? "";

  const options: StripePaymentElementOptions = useMemo(
    () => ({
      layout: "tabs",
      defaultValues: { billingDetails: { name, email } },
    }),
    [name, email],
  );

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!stripe || !elements) return;

    mutate(
      { stripe, elements },
      {
        onSuccess: onSaved,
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
            options={options}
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
          {isPending ? <Loader className="grow-0" /> : <Check />}
          Save payment method
        </Button>
      </div>
    </form>
  );
}
