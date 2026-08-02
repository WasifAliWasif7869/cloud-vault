"use client";

import { useForm } from "react-hook-form";
import { standardSchemaResolver } from "@hookform/resolvers/standard-schema";
import { Lock, Mail } from "lucide-react";
import { FormProvider } from "@/components/shared/form";
import FormButton from "@/components/shared/form-button";
import InputWithIcon from "@/components/shared/input-with-icon";
import { useIsContinueWithGooglePending } from "../hooks/use-continue-with-google";
import { useLogin } from "../hooks/use-login";
import { SignInFormValues, signInSchema } from "../schemas/sign-in.schema";
import AuthFormError from "./auth-form-error";

export default function SignInForm() {
  const { mutate, isPending, error } = useLogin();
  const isGooglePending = useIsContinueWithGooglePending();
  const form = useForm<SignInFormValues>({
    resolver: standardSchemaResolver(signInSchema),
    defaultValues: { email: "", password: "" },
  });

  function onSubmit(values: SignInFormValues) {
    mutate(values);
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
        autoComplete="current-password"
      />

      <FormButton
        type="submit"
        size="xl"
        variant="brand"
        className="mt-2 w-full"
        requireDirty={false}
      >
        Sign in
      </FormButton>
    </FormProvider>
  );
}
