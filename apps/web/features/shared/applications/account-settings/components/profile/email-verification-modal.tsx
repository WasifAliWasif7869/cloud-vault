"use client";

import ErrorFallback from "@/components/shared/error-fallback";
import { useFormContext } from "@/components/shared/form";
import IconChip from "@/components/shared/icon-chip";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import ResendCodeBlock from "@/features/auth/components/verification/resend-code-block";
import VerificationCodeInput from "@/features/auth/components/verification/verification-code-input";
import { useUpdateProfile } from "@/features/settings/hooks/use-update-profile";
import type { ProfileFormValues } from "@/features/settings/schemas/profile.schema";
import { EMAIL_OTP_EXPIRY_MINUTES, EMAIL_OTP_LENGTH } from "@/lib/constants";
import { MailCheckIcon } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

interface EmailVerificationModalProps {
  open: boolean;
  setOpen: (open: boolean) => void;
}

export default function EmailVerificationModal({
  open,
  setOpen,
}: EmailVerificationModalProps) {
  const { getValues, resetField } = useFormContext<ProfileFormValues>();
  const [otp, setOtp] = useState("");
  const { mutate, isPending, error, reset } = useUpdateProfile();

  function handleOpenChange(next: boolean) {
    if (!next) {
      setOtp("");
      reset();
      resetField("email");
    }
    setOpen(next);
  }

  function handleOtpChange(value: string) {
    if (error) reset();
    setOtp(value);
  }

  function handleVerify() {
    if (otp.length !== EMAIL_OTP_LENGTH || isPending) return;
    const { name, email } = getValues();
    mutate(
      { name, email, otp },
      {
        onSuccess: () => {
          toast.success("Your email has been updated.");
          setOtp("");
          setOpen(false);
        },
      },
    );
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader className="items-start gap-3">
          <IconChip tone="brand">
            <MailCheckIcon />
          </IconChip>
          <DialogTitle>Verify your new email</DialogTitle>
          <DialogDescription>
            Enter the {EMAIL_OTP_LENGTH}-digit code we sent to{" "}
            <span className="text-foreground">{getValues("email")}</span>. It
            expires in {EMAIL_OTP_EXPIRY_MINUTES} minutes.
          </DialogDescription>
        </DialogHeader>

        {error && <ErrorFallback error={error} />}

        <VerificationCodeInput
          value={otp}
          onValueChange={handleOtpChange}
          onValueComplete={handleVerify}
          disabled={isPending}
          invalid={!!error}
        />

        <ResendCodeBlock
          onResent={() => {
            setOtp("");
            reset();
          }}
          disabled={isPending}
        />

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
            disabled={otp.length !== EMAIL_OTP_LENGTH || isPending}
          >
            {isPending ? "Verifying…" : "Verify email"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
