"use client";

import { Button } from "@cloudvault/ui/components/button";
import { MailIcon } from "lucide-react";
import Loader from "@/components/shared/loader";
import { useSendAdminCode } from "../../hooks/use-send-admin-code";

export default function SendCodeButton({ onSent }: { onSent: () => void }) {
  const { mutate, isPending } = useSendAdminCode();

  return (
    <Button
      type="button"
      variant="brand"
      size="lg"
      onClick={() => mutate(undefined, { onSuccess: onSent })}
      disabled={isPending}
      aria-busy={isPending || undefined}
    >
      {isPending ? <Loader className="grow-0" /> : <MailIcon />}
      {isPending ? "Sending code…" : "Send code"}
    </Button>
  );
}
