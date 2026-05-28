"use client";

import { Button } from "@/components/ui/button";
import { LogOut } from "lucide-react";

export default function SignOut() {
  const handleSignOut = () => {
    // TODO: wire up sign-out mutation
  };

  return (
    <Button
      type="button"
      onClick={handleSignOut}
      size="lg"
      variant="hover-destructive"
      className="w-full justify-start px-2.5"
    >
      <LogOut />
      <span>Sign out</span>
    </Button>
  );
}
