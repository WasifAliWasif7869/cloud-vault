"use client";

import { useState } from "react";
import { ShieldCheckIcon } from "lucide-react";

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
import { useCancelSignIn } from "../../hooks/use-cancel-sign-in";
import { useVerifySignInCode } from "../../hooks/use-verify-sign-in-code";
import type { SignInFormValues } from "../../schemas/sign-in.schema";
import AuthFormError from "../auth-form-error";
import SignInResendCodeBlock from "./sign-in-resend-code-block";
import VerificationCodeInput from "./verification-code-input";

interface SignInVerificationModalProps {
  open: boolean;
  setOpen: (open: boolean) => void;
}

export default function SignInVerificationModal({
  open,
  setOpen,
}: SignInVerificationModalProps) {
  const { getValues } = useFormContext<SignInFormValues>();
  const [otp, setOtp] = useState("");
  const { mutate, isPending, error, reset } = useVerifySignInCode();
  const { mutate: cancelSignIn } = useCancelSignIn();

  function closeModal() {
    setOtp("");
    reset();
    setOpen(false);
  }

  function handleOpenChange(next: boolean) {
    if (next) return setOpen(true);
    cancelSignIn();
    closeModal();
  }

  function handleVerify() {
    if (otp.length !== EMAIL_OTP_LENGTH) return;
    mutate(otp, {
      onSuccess: ({ data }) => {
        if (data.status === "session-limit") closeModal();
      },
    });
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader className="items-start gap-3">
          <IconChip tone="brand">
            <ShieldCheckIcon />
          </IconChip>
          <DialogTitle>Check your email</DialogTitle>
          <DialogDescription>
            Enter the {EMAIL_OTP_LENGTH}-digit code we sent to{" "}
            <span className="text-foreground">{getValues("email")}</span> to
            finish signing in. It expires in {EMAIL_OTP_EXPIRY_MINUTES} minutes.
          </DialogDescription>
        </DialogHeader>

        <AuthFormError error={error} />

        <VerificationCodeInput
          value={otp}
          onValueChange={setOtp}
          onValueComplete={handleVerify}
          disabled={isPending}
          invalid={!!error}
        />

        <SignInResendCodeBlock onResent={() => setOtp("")} disabled={isPending} />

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
            {isPending ? "Verifying…" : "Sign in"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
