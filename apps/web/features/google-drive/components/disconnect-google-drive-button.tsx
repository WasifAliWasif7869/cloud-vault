import { Button } from "@/components/ui/button";
import { Unplug } from "lucide-react";
import dynamic from "next/dynamic";
import { useState } from "react";

const DisconnectDriveModal = dynamic(() => import("./disconnect-drive-modal"), {
  ssr: false,
});

export default function DisconnectGoogleDriveButton() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button variant="destructive" size="sm" onClick={() => setOpen(true)}>
        <Unplug />
        Disconnect Drive
      </Button>
      <DisconnectDriveModal open={open} setOpen={setOpen} />
    </>
  );
}
