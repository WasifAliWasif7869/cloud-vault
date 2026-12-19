"use client";

import { useState } from "react";
import Timer from "@/components/shared/timer";
import { Button } from "@cloudvault/ui/components/button";
import { EMAIL_OTP_RESEND_SECONDS } from "@/lib/constants";
import { useResendSignInCode } from "../../hooks/use-resend-sign-in-code";

interface SignInResendCodeBlockProps {
  onResent: () => void;
  disabled?: boolean;
}

export default function SignInResendCodeBlock({
  onResent,
  disabled,
}: SignInResendCodeBlockProps) {
  const [attempt, setAttempt] = useState(0);
  const { mutate, isPending } = useResendSignInCode();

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
      <Timer key={attempt} seconds={EMAIL_OTP_RESEND_SECONDS}>
        {({ isExpired, formatted }) =>
          isExpired ? (
            <Button
              type="button"
              variant="link"
              className="h-auto p-0"
              onClick={handleResend}
              disabled={isPending || disabled}
            >
              {isPending ? "Resending…" : "Resend code"}
            </Button>
          ) : (
            <span className="text-muted-foreground" aria-live="off">
              Resend code in{" "}
              <span className="text-foreground tabular-nums">{formatted}</span>
            </span>
          )
        }
      </Timer>
    </div>
  );
}
