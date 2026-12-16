"use client";

import { Button } from "@cloudvault/ui/components/button";
import { useGetProfile } from "@/hooks/use-get-profile";
import { ShieldCheck } from "lucide-react";

export default function AdminPortalMenuItem() {
  const { data } = useGetProfile();

  if (data?.user.role !== "admin") return null;

  return (
    <Button
      size="lg"
      variant="ghost"
      nativeButton={false}
      render={<a href="/admin" />}
      className="w-full justify-start px-2.5"
    >
      <ShieldCheck />
      <span>Admin portal</span>
    </Button>
  );
}
