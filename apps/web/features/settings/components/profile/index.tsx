"use client";

import { useState } from "react";
import { standardSchemaResolver } from "@hookform/resolvers/standard-schema";
import { useForm } from "react-hook-form";

import { FormProvider } from "@/components/shared/form";
import { useGetProfile } from "@/hooks/use-get-profile";
import { useSendVerificationEmail } from "@/features/auth/hooks/use-send-verification-email";
import { useUpdateProfile } from "../../hooks/use-update-profile";
import {
  profileSchema,
  type ProfileFormValues,
} from "../../schemas/profile.schema";
import AccountDetails from "./account-details";
import EmailVerificationModal from "./email-verification-modal";
import ProfilePhoto from "./profile-photo";

export default function Profile() {
  const { data, isPending } = useGetProfile();
  const { mutate, isPending: isSaving } = useUpdateProfile();
  const { mutate: sendVerificationEmail, isPending: isSendingVerification } =
    useSendVerificationEmail();
  const [isVerifyOpen, setIsVerifyOpen] = useState(false);

  const defaultValues = {
    displayName: data?.user.name || "",
    email: data?.user.email || "",
    profileImage: data?.user.profileImage || null,
  };
  const form = useForm<ProfileFormValues>({
    resolver: standardSchemaResolver(profileSchema),
    defaultValues,
    values: defaultValues,
  });

  function onSubmit(values: ProfileFormValues) {
    if (values.email !== defaultValues.email) {
      sendVerificationEmail(
        { email: values.email },
        { onSuccess: () => setIsVerifyOpen(true) },
      );
      return;
    }
    mutate(values);
  }

  return (
    <FormProvider
      form={form}
      onSubmit={form.handleSubmit(onSubmit)}
      disabled={isPending || isSaving || isSendingVerification}
      isPending={isSaving || isSendingVerification}
      className="flex flex-col gap-5"
    >
      <ProfilePhoto />
      <AccountDetails />
      <EmailVerificationModal
        open={isVerifyOpen}
        setOpen={setIsVerifyOpen}
      />
    </FormProvider>
  );
}
