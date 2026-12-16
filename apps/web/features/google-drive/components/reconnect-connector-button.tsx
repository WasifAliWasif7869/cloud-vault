"use client";

import { Button } from "@cloudvault/ui/components/button";
import { PlugZap } from "lucide-react";
import { useGoogleDriveLogin } from "../hooks/use-google-drive-login";

export default function ReconnectConnectorButton() {
  const { mutate: startAuth, isPending } = useGoogleDriveLogin();

  return (
    <Button
      type="button"
      size="sm"
      disabled={isPending}
      aria-busy={isPending || undefined}
      onClick={() => startAuth()}
    >
      <PlugZap />
      Reconnect
    </Button>
  );
}
