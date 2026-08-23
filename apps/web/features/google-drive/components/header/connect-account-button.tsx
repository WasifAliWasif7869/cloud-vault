"use client";

import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { useGoogleDriveLogin } from "../../hooks/use-google-drive-login";

export default function ConnectAccountButton() {
  const { mutate: startAuth, isPending, isError } = useGoogleDriveLogin();

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      disabled={isPending}
      aria-busy={isPending || undefined}
      onClick={() => startAuth()}
    >
      <Plus />
      {isError ? "Try again" : "Connect another account"}
    </Button>
  );
}
