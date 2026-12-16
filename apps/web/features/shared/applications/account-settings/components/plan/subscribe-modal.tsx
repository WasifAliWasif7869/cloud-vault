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
import {
  buildStripeAppearance,
  stripeFonts,
  stripePromise,
} from "@/lib/stripe";
import { Elements } from "@stripe/react-stripe-js";
import { CreditCard } from "lucide-react";
import { useMemo, useState } from "react";
import type { SubscribeApiResponse } from "../../hooks/use-subscribe-plan";
import SubscribeActivating from "./subscribe-activating";
import SubscribePaymentForm from "./subscribe-payment-form";
import SubscribeSummary from "./subscribe-summary";

interface SubscribeModalProps {
  checkout: SubscribeApiResponse;
  open: boolean;
  setOpen: (open: boolean) => void;
}

export default function SubscribeModal({
  checkout,
  open,
  setOpen,
}: SubscribeModalProps) {
  const [isPaid, setIsPaid] = useState(false);
  const planName = checkout.plan.name;

  const options = useMemo(
    () => ({
      clientSecret: checkout.clientSecret ?? undefined,
      appearance: buildStripeAppearance(),
      fonts: stripeFonts,
      loader: "never" as const,
    }),
    [checkout.clientSecret],
  );

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="flex max-h-[90svh] flex-col overflow-y-auto sm:max-w-[min(56rem,calc(100%-2rem))]">
        <DialogHeader className="flex-row items-center gap-3 pe-8">
          <IconChip tone="brand">
            <CreditCard />
          </IconChip>
          <div className="flex flex-col gap-1">
            <DialogTitle>Subscribe to {planName}</DialogTitle>
            <DialogDescription>
              Your subscription starts as soon as the payment goes through.
            </DialogDescription>
          </div>
        </DialogHeader>

        {isPaid ? (
          <SubscribeActivating
            planName={planName}
            onActivated={() => setOpen(false)}
          />
        ) : (
          <div className="grid gap-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] md:items-start">
            <SubscribeSummary checkout={checkout} />
            {stripePromise && checkout.clientSecret ? (
              <ErrorBoundary
                action={
                  <DialogClose
                    render={<Button variant="ghost" type="button" />}
                  >
                    Close
                  </DialogClose>
                }
              >
                <Elements stripe={stripePromise} options={options}>
                  <SubscribePaymentForm onPaid={() => setIsPaid(true)} />
                </Elements>
              </ErrorBoundary>
            ) : (
              <p className="text-sm text-destructive-text">
                {stripePromise
                  ? "This subscription did not return a payment secret, so it cannot be paid here."
                  : "Payments are unavailable — NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY is not set."}
              </p>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
