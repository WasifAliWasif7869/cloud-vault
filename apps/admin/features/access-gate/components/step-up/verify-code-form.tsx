"use client";

import { Button } from "@cloudvault/ui/components/button";
import { ShieldCheckIcon } from "lucide-react";
import { useState } from "react";
import ErrorFallback from "@/components/shared/error-fallback";
import Loader from "@/components/shared/loader";
import { ADMIN_OTP_LENGTH } from "@/lib/constants";
import { useVerifyAdminCode } from "../../hooks/use-verify-admin-code";
import ResendCodeButton from "./resend-code-button";
import VerificationCodeInput from "./verification-code-input";

export default function VerifyCodeForm() {
  const [otp, setOtp] = useState("");
  const { mutate, isPending, isSuccess, error, reset } = useVerifyAdminCode();
  const isBusy = isPending || isSuccess;

  function handleVerify(code: string) {
    if (code.length !== ADMIN_OTP_LENGTH || isBusy) return;
    reset();
    mutate(code);
  }

  function handleResent() {
    setOtp("");
    reset();
  }

  return (
    <div className="flex flex-col gap-4">
      {error && <ErrorFallback error={error} />}

      <VerificationCodeInput
        value={otp}
        onValueChange={setOtp}
        onValueComplete={handleVerify}
        disabled={isBusy}
        invalid={!!error}
      />

      <Button
        type="button"
        variant="brand"
        size="lg"
        onClick={() => handleVerify(otp)}
        disabled={otp.length !== ADMIN_OTP_LENGTH || isBusy}
        aria-busy={isBusy || undefined}
      >
        {isBusy ? <Loader className="grow-0" /> : <ShieldCheckIcon />}
        {isBusy ? "Verifying…" : "Verify"}
      </Button>

      <ResendCodeButton onResent={handleResent} disabled={isBusy} />
    </div>
  );
}
