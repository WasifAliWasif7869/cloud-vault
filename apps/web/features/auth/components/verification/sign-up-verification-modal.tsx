"use client";

import { useState } from "react";
import { MailCheckIcon } from "lucide-react";

import { useFormContext } from "@/components/shared/form";
import IconChip from "@/components/shared/icon-chip";
import { Button } from "@cloudvault/ui/components/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@cloudvault/ui/components/dialog";
import { EMAIL_OTP_EXPIRY_MINUTES, EMAIL_OTP_LENGTH } from "@/lib/constants";
import { useSignUp } from "../../hooks/use-sign-up";
import type { SignUpFormValues } from "../../schemas/sign-up.schema";
import AuthFormError from "../auth-form-error";
import ResendCodeBlock from "./resend-code-block";
import VerificationCodeInput from "./verification-code-input";

interface SignUpVerificationModalProps {
  open: boolean;
  setOpen: (open: boolean) => void;
}

export default function SignUpVerificationModal({
  open,
  setOpen,
}: SignUpVerificationModalProps) {
  const { getValues } = useFormContext<SignUpFormValues>();
  const [otp, setOtp] = useState("");
  const { mutate, isPending, error, reset } = useSignUp();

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

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader className="items-start gap-3">
          <IconChip tone="brand">
            <MailCheckIcon />
          </IconChip>
          <DialogTitle>Verify your email</DialogTitle>
          <DialogDescription>
            Enter the {EMAIL_OTP_LENGTH}-digit code we sent to{" "}
            <span className="text-foreground">{getValues("email")}</span>. It
            expires in {EMAIL_OTP_EXPIRY_MINUTES} minutes.
          </DialogDescription>
        </DialogHeader>

        <AuthFormError error={error} />

        <VerificationCodeInput
          value={otp}
          onValueChange={setOtp}
          onValueComplete={handleCreateAccount}
          disabled={isPending}
          invalid={!!error}
        />

        <ResendCodeBlock onResent={() => setOtp("")} disabled={isPending} />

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
