"use client";

import { Button } from "@cloudvault/ui/components/button";
import { TrashIcon } from "lucide-react";
import { useState } from "react";
import DeleteAccountModal from "./delete-account-modal";

export default function DeleteAccountButton() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button type="button" variant="destructive" onClick={() => setOpen(true)}>
        <TrashIcon />
        Delete account
      </Button>
      <DeleteAccountModal open={open} setOpen={setOpen} />
    </>
  );
}
