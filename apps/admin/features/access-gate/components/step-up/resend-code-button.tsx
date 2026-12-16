"use client";

import { Button } from "@cloudvault/ui/components/button";
import { useState } from "react";
import Timer from "@/components/shared/timer";
import { ADMIN_OTP_RESEND_SECONDS } from "@/lib/constants";
import { useSendAdminCode } from "../../hooks/use-send-admin-code";

export default function ResendCodeButton({
  onResent,
  disabled,
}: {
  onResent: () => void;
  disabled?: boolean;
}) {
  const [attempt, setAttempt] = useState(0);
  const { mutate, isPending } = useSendAdminCode();

  function handleResend() {
    mutate(undefined, {
      onSuccess: () => {
        setAttempt((current) => current + 1);
        onResent();
      },
    });
  }

  return (
    <div className="flex justify-center text-sm">
      <Timer key={attempt} seconds={ADMIN_OTP_RESEND_SECONDS}>
        {({ isExpired, formatted }) =>
          isExpired ? (
            <Button
              type="button"
              variant="link"
              className="h-auto p-0"
              onClick={handleResend}
              disabled={isPending || disabled}
            >
              {isPending ? "Sending…" : "Send a new code"}
            </Button>
          ) : (
            <span className="text-muted-foreground" aria-live="off">
              Send a new code in{" "}
              <span className="text-foreground tabular-nums">{formatted}</span>
            </span>
          )
        }
      </Timer>
    </div>
  );
}
