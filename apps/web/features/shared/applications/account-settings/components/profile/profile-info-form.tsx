"use client";

import ErrorFallback from "@/components/shared/error-fallback";
import { FormProvider } from "@/components/shared/form";
import FormButton from "@/components/shared/form-button";
import InputField from "@/components/shared/input-field";
import { useGetProfile } from "@/hooks/use-get-profile";
import { standardSchemaResolver } from "@hookform/resolvers/standard-schema";
import { Check } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { useUpdateProfile } from "../../hooks/use-update-profile";
import {
  profileSchema,
  type ProfileFormValues,
} from "../../schemas/profile.schema";

export default function ProfileInfoForm() {
  const { data, isPending } = useGetProfile();
  const { mutate, isPending: isSaving, error, reset } = useUpdateProfile();

  const defaultValues = { name: data?.user.name || "" };
  const form = useForm<ProfileFormValues>({
    resolver: standardSchemaResolver(profileSchema),
    defaultValues,
    values: defaultValues,
  });

  function onSubmit({ name }: ProfileFormValues) {
    reset();
    mutate(
      { name },
      { onSuccess: () => toast.success("Your profile has been updated.") },
    );
  }

  return (
    <FormProvider
      form={form}
      onSubmit={form.handleSubmit(onSubmit)}
      disabled={isPending || isSaving}
      isPending={isSaving}
      className="flex max-w-xl flex-col gap-5"
    >
      {error && <ErrorFallback error={error} />}

      <InputField
        name="name"
        type="text"
        label="Display name"
        placeholder="Your name"
        size="lg"
        required
      />

      <FormButton
        type="submit"
        variant="brand"
        size="xl"
        className="self-start"
      >
        <Check />
        Save changes
      </FormButton>
    </FormProvider>
  );
}
