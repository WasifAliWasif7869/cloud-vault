"use client";

import { OTPField } from "@base-ui/react/otp-field";
import { ADMIN_OTP_LENGTH } from "@/lib/constants";

interface VerificationCodeInputProps {
  value: string;
  onValueChange: (value: string) => void;
  onValueComplete: (value: string) => void;
  disabled?: boolean;
  invalid?: boolean;
}

export default function VerificationCodeInput({
  value,
  onValueChange,
  onValueComplete,
  disabled,
  invalid,
}: VerificationCodeInputProps) {
  return (
    <OTPField.Root
      length={ADMIN_OTP_LENGTH}
      value={value}
      onValueChange={onValueChange}
      onValueComplete={onValueComplete}
      disabled={disabled}
      aria-label={`${ADMIN_OTP_LENGTH}-digit verification code`}
    >
      <div className="flex justify-center gap-2 py-2 sm:gap-3">
        {Array.from({ length: ADMIN_OTP_LENGTH }).map((_, index) => (
          <OTPField.Input
            key={index}
            data-invalid={invalid || undefined}
            className="size-12 rounded-xl border border-input bg-input/30 text-center text-lg tabular-nums transition-colors outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 data-filled:border-ring data-filled:text-foreground-strong data-invalid:border-destructive data-invalid:ring-3 data-invalid:ring-destructive/20"
          />
        ))}
      </div>
    </OTPField.Root>
  );
}
