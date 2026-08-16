"use client";

import { useGetProfile } from "@/hooks/use-get-profile";

export const useHasPassword = () => {
  const { data } = useGetProfile();
  return !data?.user.provider;
};
