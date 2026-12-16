"use client";

import ErrorBoundary from "@/components/shared/error-boundary";
import IconChip from "@/components/shared/icon-chip";
import { Button } from "@cloudvault/ui/components/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@cloudvault/ui/components/dialog";
import { useSubscription } from "@/hooks/use-subscription";
import {
  buildStripeAppearance,
  stripeFonts,
  stripePromise,
} from "@/lib/stripe";
import { Elements } from "@stripe/react-stripe-js";
import { CreditCard } from "lucide-react";
import { useMemo, useState } from "react";
import { hasCardDetails } from "../../lib/subscription";
import UpdatePaymentMethodForm from "./update-payment-method-form";
import UpdatePaymentMethodSaving from "./update-payment-method-saving";
import { StripeElementsOptions } from "@stripe/stripe-js";

interface UpdatePaymentMethodModalProps {
  clientSecret: string;
  open: boolean;
  setOpen: (open: boolean) => void;
}

export default function UpdatePaymentMethodModal({
  clientSecret,
  open,
  setOpen,
}: UpdatePaymentMethodModalProps) {
  const { subscription } = useSubscription();
  const [isSaved, setIsSaved] = useState(false);
  const card = subscription?.card;

  const options: StripeElementsOptions = useMemo(
    () => ({
      clientSecret,
      appearance: buildStripeAppearance(),
      fonts: stripeFonts,
      loader: "never" as const,
    }),
    [clientSecret],
  );

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="flex max-h-[90svh] flex-col overflow-y-auto sm:max-w-[min(36rem,calc(100%-2rem))]">
        <DialogHeader className="flex-row items-center gap-3 pe-8">
          <IconChip tone="brand">
            <CreditCard />
          </IconChip>
          <div className="flex flex-col gap-1">
            <DialogTitle>Update payment method</DialogTitle>
            <DialogDescription>
              {hasCardDetails(card) && card
                ? `This replaces your ${card.brand} ending ${card.last4} for future bills.`
                : "This payment method will be used for future bills."}
            </DialogDescription>
          </div>
        </DialogHeader>

        {isSaved ? (
          <UpdatePaymentMethodSaving onDone={() => setOpen(false)} />
        ) : stripePromise ? (
          <ErrorBoundary
            action={
              <DialogClose render={<Button variant="ghost" type="button" />}>
                Close
              </DialogClose>
            }
          >
            <Elements stripe={stripePromise} options={options}>
              <UpdatePaymentMethodForm onSaved={() => setIsSaved(true)} />
            </Elements>
          </ErrorBoundary>
        ) : (
          <p className="text-sm text-destructive-text">
            Payments are unavailable — NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY is not
            set.
          </p>
        )}
      </DialogContent>
    </Dialog>
  );
}
