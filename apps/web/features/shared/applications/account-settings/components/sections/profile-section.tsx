"use client";

import { FormProvider } from "@/components/shared/form";
import FormButton from "@/components/shared/form-button";
import InputField from "@/components/shared/input-field";
import InputWithIcon from "@/components/shared/input-with-icon";
import { useUpdateProfile } from "@/features/settings/hooks/use-update-profile";
import {
  profileSchema,
  type ProfileFormValues,
} from "@/features/settings/schemas/profile.schema";
import { TabsContent } from "@/components/ui/tabs";
import { useGetProfile } from "@/hooks/use-get-profile";
import { standardSchemaResolver } from "@hookform/resolvers/standard-schema";
import { Check, Mail } from "lucide-react";
import { useForm } from "react-hook-form";
import ProfileAvatar from "../profile-avatar";

export default function ProfileSection() {
  const { data, isPending } = useGetProfile();
  const { mutate, isPending: isSaving } = useUpdateProfile();

  const defaultValues = {
    name: data?.user.name || "",
    email: data?.user.email || "",
    profileImage: data?.user.profileImage || null,
  };
  const form = useForm<ProfileFormValues>({
    resolver: standardSchemaResolver(profileSchema),
    defaultValues,
    values: defaultValues,
  });

  function onSubmit(values: ProfileFormValues) {
    mutate(values);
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
        disabled={isPending || isSaving}
        isPending={isSaving}
        className="flex max-w-xl flex-col gap-5"
      >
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
          disabled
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
    </TabsContent>
  );
}
