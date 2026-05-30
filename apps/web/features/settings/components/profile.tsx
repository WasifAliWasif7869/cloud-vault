"use client";

import { useForm } from "react-hook-form";
import { standardSchemaResolver } from "@hookform/resolvers/standard-schema";

import { FormProvider } from "@/components/shared/form";
import {
  profileSchema,
  type ProfileFormValues,
} from "../schemas/profile.schema";
import AccountDetails from "./account-details";
import ProfilePhoto from "./profile-photo";
import { useGetProfile } from "@/hooks/use-get-profile";

export default function Profile() {
  const { data, isPending } = useGetProfile();
  const defaultValues = {
    displayName: data?.user.name || "",
    email: data?.user.email || "",
    photo: data?.user.profileImage || null,
  };
  const form = useForm<ProfileFormValues>({
    resolver: standardSchemaResolver(profileSchema),
    defaultValues,
    values: defaultValues,
  });

  function onSubmit(values: ProfileFormValues) {
    console.log(values);
  }

  return (
    <FormProvider
      form={form}
      onSubmit={form.handleSubmit(onSubmit)}
      disabled={isPending}
      className="flex flex-col gap-5"
    >
      <ProfilePhoto />
      <AccountDetails />
    </FormProvider>
  );
}
