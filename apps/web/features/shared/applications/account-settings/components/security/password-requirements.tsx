"use client";

import { useFormContext } from "@/components/shared/form";
import { PASSWORD_REQUIREMENTS } from "../../lib/password-requirements";
import type { ChangePasswordFormValues } from "../../schemas/change-password.schema";

import { Check, X } from "lucide-react";

export default function PasswordRequirements() {
  const { watch } = useFormContext<ChangePasswordFormValues>();
  const newPassword = watch("newPassword") ?? "";
  const confirmPassword = watch("confirmPassword") ?? "";

  return (
    <div className="flex flex-col gap-3 rounded-lg border bg-muted/30 p-4">
      <p className="text-xs font-medium text-foreground-strong">
        Your new password must have
      </p>
      <ul aria-live="polite" className="flex flex-col gap-2">
        {PASSWORD_REQUIREMENTS.map((requirement) => (
          <PasswordRequirementItem
            key={requirement.id}
            label={requirement.label}
            met={requirement.test(newPassword)}
          />
        ))}
        <PasswordRequirementItem
          label="Both new password fields match"
          met={newPassword.length > 0 && newPassword === confirmPassword}
        />
      </ul>
    </div>
  );
}

interface PasswordRequirementItemProps {
  label: string;
  met: boolean;
}

function PasswordRequirementItem({ label, met }: PasswordRequirementItemProps) {
  return (
    <li
      data-met={met || undefined}
      className="flex items-center gap-2 text-xs text-muted-foreground transition-colors data-met:text-success-text"
    >
      <span
        data-met={met || undefined}
        aria-hidden="true"
        className="flex size-4 shrink-0 items-center justify-center rounded-full bg-destructive/10 text-destructive-text transition-colors data-met:bg-success-muted data-met:text-success-text"
      >
        {met ? <Check className="size-3" /> : <X className="size-3" />}
      </span>
      <span className="text-pretty">{label}</span>
      <span className="sr-only">{met ? "met" : "not met"}</span>
    </li>
  );
}
