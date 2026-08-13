"use client";

import ErrorFallback from "@/components/shared/error-fallback";
import { FormProvider } from "@/components/shared/form";
import FormButton from "@/components/shared/form-button";
import InputField from "@/components/shared/input-field";
import InputWithIcon from "@/components/shared/input-with-icon";
import { useSendVerificationEmail } from "@/features/auth/hooks/use-send-verification-email";
import { useUpdateProfile } from "@/features/settings/hooks/use-update-profile";
import {
  profileSchema,
  type ProfileFormValues,
} from "@/features/settings/schemas/profile.schema";
import { TabsContent } from "@/components/ui/tabs";
import { useGetProfile } from "@/hooks/use-get-profile";
import { standardSchemaResolver } from "@hookform/resolvers/standard-schema";
import { Check, Mail } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import EmailVerificationModal from "../profile/email-verification-modal";
import ProfileAvatar from "../profile-avatar";

export default function ProfileSection() {
  const { data, isPending } = useGetProfile();
  const { mutate, isPending: isSaving } = useUpdateProfile();
  const {
    mutate: sendVerificationEmail,
    isPending: isSendingCode,
    error: sendCodeError,
    reset: resetSendCode,
  } = useSendVerificationEmail();
  const [isVerifyOpen, setIsVerifyOpen] = useState(false);

  const currentEmail = data?.user.email || "";
  const defaultValues = {
    name: data?.user.name || "",
    email: currentEmail,
    profileImage: data?.user.profileImage || null,
  };
  const form = useForm<ProfileFormValues>({
    resolver: standardSchemaResolver(profileSchema),
    defaultValues,
    values: defaultValues,
  });

  function onSubmit({ name, email }: ProfileFormValues) {
    resetSendCode();

    if (email !== currentEmail) {
      sendVerificationEmail(
        { email },
        { onSuccess: () => setIsVerifyOpen(true) },
      );
      return;
    }

    mutate(
      { name, email },
      { onSuccess: () => toast.success("Your profile has been updated.") },
    );
  }

  return (
    <TabsContent value="profile" className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h3>Profile</h3>
        <p className="description">Update your personal details.</p>
      </div>
      <ProfileAvatar />
      <FormProvider
        form={form}
        onSubmit={form.handleSubmit(onSubmit)}
        disabled={isPending || isSaving || isSendingCode}
        isPending={isSaving || isSendingCode}
        className="flex max-w-xl flex-col gap-5"
      >
        {sendCodeError && <ErrorFallback error={sendCodeError} />}

        <InputField
          name="name"
          type="text"
          label="Display name"
          size="lg"
          required
        />
        <InputWithIcon
          name="email"
          icon={<Mail />}
          type="email"
          label="Email"
          size="lg"
          autoComplete="email"
          description="Changing your email sends a verification code to the new address."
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

        <EmailVerificationModal open={isVerifyOpen} setOpen={setIsVerifyOpen} />
      </FormProvider>
    </TabsContent>
  );
}
