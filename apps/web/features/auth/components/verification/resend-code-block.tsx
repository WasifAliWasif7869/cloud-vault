"use client";

import { useState } from "react";
import { useFormContext } from "@/components/shared/form";
import Timer from "@/components/shared/timer";
import { Button } from "@cloudvault/ui/components/button";
import { EMAIL_OTP_RESEND_SECONDS } from "@/lib/constants";
import { useSendVerificationEmail } from "../../hooks/use-send-verification-email";
import type { SignUpFormValues } from "../../schemas/sign-up.schema";

interface ResendCodeBlockProps {
  onResent: () => void;
  disabled?: boolean;
}

export default function ResendCodeBlock({
  onResent,
  disabled,
}: ResendCodeBlockProps) {
  const { getValues } = useFormContext<SignUpFormValues>();
  const [attempt, setAttempt] = useState(0);
  const { mutate, isPending } = useSendVerificationEmail();

  function handleResend() {
    mutate(
      { email: getValues("email") },
      {
        onSuccess: () => {
          setAttempt((current) => current + 1);
          onResent();
        },
      },
    );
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
