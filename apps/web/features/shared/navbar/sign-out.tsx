"use client";

import { Button } from "@/components/ui/button";
import { useLogout } from "@/hooks/use-logout";
import { LogOut } from "lucide-react";

export default function SignOut() {
  const { mutate: logout, isPending } = useLogout();

  return (
    <Button
      type="button"
      onClick={() => logout()}
      disabled={isPending}
      size="lg"
      variant="hover-destructive"
      className="w-full justify-start px-2.5"
    >
      <LogOut />
      <span>Sign out</span>
    </Button>
  );
}
