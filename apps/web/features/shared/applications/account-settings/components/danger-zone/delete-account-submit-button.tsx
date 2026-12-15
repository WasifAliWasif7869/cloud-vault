"use client";

import { useFormContext } from "@/components/shared/form";
import FormButton from "@/components/shared/form-button";
import { TrashIcon } from "lucide-react";
import { useWatch } from "react-hook-form";
import { useHasPassword } from "../../hooks/use-has-password";
import type { DeleteAccountFormValues } from "../../schemas/delete-account.schema";

export default function DeleteAccountSubmitButton({
  email,
}: {
  email: string;
}) {
  const hasPassword = useHasPassword();
  const { control, isPending } = useFormContext<DeleteAccountFormValues>();
  const [password, confirmation] = useWatch({
    control,
    name: ["password", "confirmation"],
  });
  const isConfirmed =
    !!email && confirmation.trim().toLowerCase() === email.toLowerCase();
  const isReady = isConfirmed && (!hasPassword || password.length > 0);

  return (
    <FormButton type="submit" variant="destructive" disabled={!isReady}>
      {!isPending && <TrashIcon />}
      {isPending ? "Deleting account…" : "Delete account"}
    </FormButton>
  );
}
