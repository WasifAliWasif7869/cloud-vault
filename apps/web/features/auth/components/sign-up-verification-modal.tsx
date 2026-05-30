"use client";

import { useState } from "react";
import { OTPFieldPreview as OTPField } from "@base-ui/react/otp-field";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import {
  EMAIL_OTP_EXPIRY_MINUTES,
  EMAIL_OTP_LENGTH,
  EMAIL_OTP_RESEND_SECONDS,
} from "@/lib/constants";
import { useFormContext } from "@/components/shared/form";
import Timer from "@/components/shared/timer";
import { useSignUp } from "../hooks/use-sign-up";
import { useSendVerificationEmail } from "../hooks/use-send-verification-email";
import type { SignUpFormValues } from "../schemas/sign-up.schema";

interface SignUpVerificationModalProps {
  open: boolean;
  setOpen: (open: boolean) => void;
}

export default function SignUpVerificationModal({
  open,
  setOpen,
}: SignUpVerificationModalProps) {
  const { getValues } = useFormContext<SignUpFormValues>();
  const email = getValues("email");

  const [otp, setOtp] = useState("");
  const [timerKey, setTimerKey] = useState(0);
  const { mutate, isPending, reset } = useSignUp();
  const { mutate: resendEmail, isPending: isResending } =
    useSendVerificationEmail();

  function handleOpenChange(next: boolean) {
    if (!next) {
      setOtp("");
      reset();
    }
    setOpen(next);
  }

  function handleCreateAccount() {
    if (otp.length !== EMAIL_OTP_LENGTH) return;
    mutate({ ...getValues(), otp });
  }

  function handleResend() {
    resendEmail(
      { email },
      {
        onSuccess: () => {
          setOtp("");
          setTimerKey((k) => k + 1);
        },
      },
    );
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Verify your email</DialogTitle>
          <DialogDescription>
            Enter the {EMAIL_OTP_LENGTH}-digit code we sent to{" "}
            <span className="font-medium text-foreground">{email}</span>. It
            will expire in{" "}
            <span className="font-medium text-foreground">
              {EMAIL_OTP_EXPIRY_MINUTES} minutes
            </span>
            .
          </DialogDescription>
        </DialogHeader>

        <OTPField.Root
          length={EMAIL_OTP_LENGTH}
          value={otp}
          onValueChange={(value) => setOtp(value)}
          onValueComplete={handleCreateAccount}
          disabled={isPending}
        >
          <div className="flex justify-center gap-2 py-2">
            {Array.from({ length: EMAIL_OTP_LENGTH }).map((_, index) => (
              <OTPField.Input
                key={index}
                className={cn(
                  "size-10 rounded-lg border border-input bg-transparent text-center text-base font-medium outline-none transition-colors",
                  "focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50",
                  "disabled:pointer-events-none disabled:opacity-50",
                  "data-filled:border-ring",
                )}
              />
            ))}
          </div>
        </OTPField.Root>

        <div
          key={`resend-${timerKey}`}
          className="flex justify-center text-sm"
        >
          <Timer seconds={EMAIL_OTP_RESEND_SECONDS}>
            {({ isExpired, formatted }) =>
              isExpired ? (
                <Button
                  type="button"
                  variant="link"
                  className="h-auto p-0"
                  onClick={handleResend}
                  disabled={isResending || isPending}
                >
                  {isResending ? "Resending…" : "Resend code"}
                </Button>
              ) : (
                <span className="text-muted-foreground">
                  Resend code in{" "}
                  <span className="font-medium text-foreground">
                    {formatted}
                  </span>
                </span>
              )
            }
          </Timer>
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => handleOpenChange(false)}
            disabled={isPending}
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="brand"
            onClick={handleCreateAccount}
            disabled={otp.length !== EMAIL_OTP_LENGTH || isPending}
          >
            {isPending ? "Creating…" : "Create account"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
