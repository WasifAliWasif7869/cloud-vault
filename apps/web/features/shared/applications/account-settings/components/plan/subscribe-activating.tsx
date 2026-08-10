"use client";

import Loader from "@/components/shared/loader";
import { useSocketEvent } from "@/hooks/use-socket-event";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useEffectEvent } from "react";
import { toast } from "sonner";
import { ACTIVATION_TIMEOUT_MS } from "../../lib/plan-config";

interface SubscribeActivatingProps {
  planName: string;
  onActivated: () => void;
}

export default function SubscribeActivating({
  planName,
  onActivated,
}: SubscribeActivatingProps) {
  const queryClient = useQueryClient();

  useSocketEvent("subscription-updated", async () => {
    await queryClient.invalidateQueries({ queryKey: ["profile", "info"] });
    toast.success(`You're on ${planName}.`);
    onActivated();
  });

  const onTimeout = useEffectEvent(async () => {
    await queryClient.invalidateQueries({ queryKey: ["profile", "info"] });
    toast.info("Payment received. Your plan will update shortly.");
    onActivated();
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
        Activating your {planName} plan…
      </p>
      <p className="text-sm text-pretty text-muted-foreground">
        Payment confirmed. Hang on while we switch your account over.
      </p>
    </div>
  );
}
