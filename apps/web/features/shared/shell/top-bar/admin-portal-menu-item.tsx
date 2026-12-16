"use client";

import { Button } from "@cloudvault/ui/components/button";
import { useGetProfile } from "@/hooks/use-get-profile";
import { ADMIN_APP_URL } from "@/lib/constants";
import { ShieldCheck } from "lucide-react";

export default function AdminPortalMenuItem() {
  const { data } = useGetProfile();

  if (data?.user.role !== "admin") return null;

  return (
    <Button
      size="lg"
      variant="ghost"
      nativeButton={false}
      render={<a href={ADMIN_APP_URL} />}
      className="w-full justify-start px-2.5"
    >
      <ShieldCheck />
      <span>Admin portal</span>
    </Button>
  );
}
