import React from "react";
import { useDisconnectGoogleDrive } from "../hook/use-disconnect-google-drive";
import { Button } from "@/components/ui/button";

export default function DisconnectGoogleDriveButton() {
  const { mutate, isPending } = useDisconnectGoogleDrive();
  return (
    <Button
      variant="outline"
      size="sm"
      onClick={() => mutate()}
      disabled={isPending}
    >
      Disconnect Drive
    </Button>
  );
}
