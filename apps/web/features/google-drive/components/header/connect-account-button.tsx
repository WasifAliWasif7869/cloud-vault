"use client";

import { Button } from "@cloudvault/ui/components/button";
import { Plus } from "lucide-react";
import { useFeatureFlags } from "@/hooks/use-public-settings";
import { useGoogleDriveLogin } from "../../hooks/use-google-drive-login";

export default function ConnectAccountButton() {
  const { mutate: startAuth, isPending, isError } = useGoogleDriveLogin();
  const { googleDrive } = useFeatureFlags();

  if (!googleDrive) return null;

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
