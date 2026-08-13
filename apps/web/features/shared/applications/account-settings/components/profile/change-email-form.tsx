"use client";

import ErrorFallback from "@/components/shared/error-fallback";
import { FormProvider } from "@/components/shared/form";
import FormButton from "@/components/shared/form-button";
import InputWithIcon from "@/components/shared/input-with-icon";
import { useSendVerificationEmail } from "@/features/auth/hooks/use-send-verification-email";
import { useGetProfile } from "@/hooks/use-get-profile";
import { EMAIL_OTP_LENGTH } from "@/lib/constants";
import { standardSchemaResolver } from "@hookform/resolvers/standard-schema";
import { Mail, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import {
  changeEmailSchema,
  type ChangeEmailFormValues,
} from "../../schemas/change-email.schema";
import EmailVerificationModal from "./email-verification-modal";

export default function ChangeEmailForm() {
  const { data, isPending } = useGetProfile();
  const {
    mutate: sendVerificationEmail,
    isPending: isSendingCode,
    error,
    reset,
  } = useSendVerificationEmail();
  const [isVerifyOpen, setIsVerifyOpen] = useState(false);

  const defaultValues = { email: data?.user.email || "" };
  const form = useForm<ChangeEmailFormValues>({
    resolver: standardSchemaResolver(changeEmailSchema),
    defaultValues,
    values: defaultValues,
  });

  function onSubmit({ email }: ChangeEmailFormValues) {
    reset();
    sendVerificationEmail(
      { email },
      { onSuccess: () => setIsVerifyOpen(true) },
    );
  }

  return (
    <FormProvider
      form={form}
      onSubmit={form.handleSubmit(onSubmit)}
      disabled={isPending || isSendingCode}
      isPending={isSendingCode}
      className="flex max-w-xl flex-col gap-5"
    >
      <div className="flex flex-col gap-1">
        <h4>Email</h4>
        <p className="description">
          Your email is how you sign in, so a new address has to be verified
          before we switch it over.
        </p>
      </div>

      {error && <ErrorFallback error={error} />}

      <InputWithIcon
        name="email"
        icon={<Mail />}
        type="email"
        label="Email"
        placeholder="you@example.com"
        size="lg"
        autoComplete="email"
        description={`We'll send a ${EMAIL_OTP_LENGTH}-digit code to the new address. Your email only changes once you enter it.`}
        required
      />

      <FormButton
        type="submit"
        variant="outline"
        size="xl"
        className="self-start"
      >
        <ShieldCheck />
        Send verification code
      </FormButton>

      <EmailVerificationModal open={isVerifyOpen} setOpen={setIsVerifyOpen} />
    </FormProvider>
  );
}
