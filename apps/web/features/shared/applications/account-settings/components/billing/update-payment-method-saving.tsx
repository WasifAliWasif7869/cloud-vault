"use client";

import Loader from "@/components/shared/loader";
import { useSocketEvent } from "@/hooks/use-socket-event";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useEffectEvent } from "react";
import { toast } from "sonner";
import { ACTIVATION_TIMEOUT_MS } from "../../lib/plan-config";

export default function UpdatePaymentMethodSaving({
  onDone,
}: {
  onDone: () => void;
}) {
  const queryClient = useQueryClient();

  useSocketEvent("subscription-updated", async () => {
    await queryClient.invalidateQueries({ queryKey: ["profile", "info"] });
    toast.success("Payment method updated.");
    onDone();
  });

  const onTimeout = useEffectEvent(async () => {
    await queryClient.invalidateQueries({ queryKey: ["profile", "info"] });
    toast.info("Payment method saved. It will show here shortly.");
    onDone();
  });

  useEffect(() => {
    const id = setTimeout(() => onTimeout(), ACTIVATION_TIMEOUT_MS);
    return () => clearTimeout(id);
  }, []);

  return (
    <div
      role="status"
      aria-live="polite"
      className="flex flex-col items-center gap-3 py-10 text-center"
    >
      <Loader size="lg" className="grow-0" />
      <p className="font-medium text-foreground-strong">
        Saving your payment method…
      </p>
      <p className="text-sm text-pretty text-muted-foreground">
        Payment method confirmed. Hang on while we set it as your default.
      </p>
    </div>
  );
}
