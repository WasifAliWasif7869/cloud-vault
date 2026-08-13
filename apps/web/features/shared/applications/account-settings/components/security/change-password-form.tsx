"use client";

import CheckboxField from "@/components/shared/checkbox-field";
import ErrorFallback from "@/components/shared/error-fallback";
import { FormProvider } from "@/components/shared/form";
import FormButton from "@/components/shared/form-button";
import InputWithIcon from "@/components/shared/input-with-icon";
import { standardSchemaResolver } from "@hookform/resolvers/standard-schema";
import { Check, Lock } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { useChangePassword } from "../../hooks/use-change-password";
import {
  changePasswordSchema,
  type ChangePasswordFormValues,
} from "../../schemas/change-password.schema";
import PasswordRequirements from "./password-requirements";

const defaultValues = {
  currentPassword: "",
  newPassword: "",
  confirmPassword: "",
  signOutOtherDevices: false,
};

export default function ChangePasswordForm() {
  const {
    mutate,
    isPending,
    error,
    reset: resetMutation,
  } = useChangePassword();
  const form = useForm<ChangePasswordFormValues>({
    resolver: standardSchemaResolver(changePasswordSchema),
    defaultValues,
  });

  function onSubmit(values: ChangePasswordFormValues) {
    resetMutation();
    mutate(values, {
      onSuccess: () => {
        toast.success("Your password has been changed.");
        form.reset(defaultValues);
      },
    });
  }

  return (
    <FormProvider
      form={form}
      onSubmit={form.handleSubmit(onSubmit)}
      disabled={isPending}
      isPending={isPending}
      className="flex max-w-xl flex-col gap-5"
    >
      {error && <ErrorFallback error={error} />}

      <InputWithIcon
        name="currentPassword"
        icon={<Lock />}
        type="password"
        label="Current password"
        placeholder="Enter your current password"
        size="lg"
        autoComplete="current-password"
        required
      />

      <InputWithIcon
        name="newPassword"
        icon={<Lock />}
        type="password"
        label="New password"
        placeholder="Create a new password"
        size="lg"
        autoComplete="new-password"
        required
      />

      <InputWithIcon
        name="confirmPassword"
        icon={<Lock />}
        type="password"
        label="Confirm new password"
        placeholder="Re-enter your new password"
        size="lg"
        autoComplete="new-password"
        required
      />

      <PasswordRequirements />

      <CheckboxField
        name="signOutOtherDevices"
        label="Sign out all other devices"
        description="Every other device will need to sign in again with the new password. You'll stay signed in here."
      />

      <FormButton
        type="submit"
        variant="brand"
        size="xl"
        className="self-start"
      >
        <Check />
        Change password
      </FormButton>
    </FormProvider>
  );
}
