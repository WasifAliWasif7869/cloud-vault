"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { standardSchemaResolver } from "@hookform/resolvers/standard-schema";
import { Lock, Mail, User } from "lucide-react";
import { FormProvider } from "@/components/shared/form";
import FormButton from "@/components/shared/form-button";
import InputWithIcon from "@/components/shared/input-with-icon";
import { useIsContinueWithGooglePending } from "../hooks/use-continue-with-google";
import { useSendVerificationEmail } from "../hooks/use-send-verification-email";
import { SignUpFormValues, signUpSchema } from "../schemas/sign-up.schema";
import AuthFormError from "./auth-form-error";
import SignUpVerificationModal from "./verification/sign-up-verification-modal";

export default function SignUpForm() {
  const { mutate, isPending, error } = useSendVerificationEmail();
  const isGooglePending = useIsContinueWithGooglePending();
  const [isVerifyOpen, setIsVerifyOpen] = useState(false);
  const form = useForm<SignUpFormValues>({
    resolver: standardSchemaResolver(signUpSchema),
    defaultValues: { name: "", email: "", password: "" },
  });

  function onSubmit(values: SignUpFormValues) {
    mutate({ email: values.email }, { onSuccess: () => setIsVerifyOpen(true) });
  }

  return (
    <FormProvider
      form={form}
      disabled={isPending || isGooglePending}
      isPending={isPending}
      onSubmit={form.handleSubmit(onSubmit)}
      className="flex flex-col gap-4"
    >
      <AuthFormError error={error} />

      <InputWithIcon
        name="name"
        label="Full name"
        icon={<User />}
        type="text"
        size="lg"
        placeholder="Jane Doe"
        autoComplete="name"
      />

      <InputWithIcon
        name="email"
        label="Email"
        icon={<Mail />}
        type="email"
        size="lg"
        placeholder="you@example.com"
        autoComplete="email"
      />

      <InputWithIcon
        name="password"
        label="Password"
        icon={<Lock />}
        type="password"
        size="lg"
        autoComplete="new-password"
        description="At least 8 characters, with a number, a symbol, and mixed case."
      />

      <FormButton
        type="submit"
        size="xl"
        variant="brand"
        className="mt-2 w-full"
        requireDirty={false}
      >
        Continue
      </FormButton>

      <SignUpVerificationModal open={isVerifyOpen} setOpen={setIsVerifyOpen} />
    </FormProvider>
  );
}
