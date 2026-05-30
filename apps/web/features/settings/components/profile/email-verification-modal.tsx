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
import { useFormContext } from "@/components/shared/form";
import { useVerifyEmail } from "../../hooks/use-verify-email";
import type { ProfileFormValues } from "../../schemas/profile.schema";

const OTP_LENGTH = 6;

interface EmailVerificationModalProps {
  open: boolean;
  setOpen: (open: boolean) => void;
}

export default function EmailVerificationModal({
  open,
  setOpen,
}: EmailVerificationModalProps) {
  const { getValues } = useFormContext<ProfileFormValues>();
  const email = getValues("email");

  const [otp, setOtp] = useState("");
  const { mutate, isPending, reset } = useVerifyEmail();

  function handleOpenChange(next: boolean) {
    if (!next) {
      setOtp("");
      reset();
    }
    setOpen(next);
  }

  function handleVerify() {
    if (otp.length !== OTP_LENGTH) return;
    mutate(
      { email, otp },
      {
        onSuccess: () => handleOpenChange(false),
      },
    );
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Verify your new email</DialogTitle>
          <DialogDescription>
            Your other profile details have been saved. To change your email to{" "}
            <span className="font-medium text-foreground">{email}</span>, enter
            the {OTP_LENGTH}-digit code we sent there.
          </DialogDescription>
        </DialogHeader>

        <OTPField.Root
          length={OTP_LENGTH}
          value={otp}
          onValueChange={(value) => setOtp(value)}
          onValueComplete={handleVerify}
          disabled={isPending}
        >
          <div className="flex justify-center gap-2 py-2">
            {Array.from({ length: OTP_LENGTH }).map((_, index) => (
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
            onClick={handleVerify}
            disabled={otp.length !== OTP_LENGTH || isPending}
          >
            {isPending ? "Verifying…" : "Verify email"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
