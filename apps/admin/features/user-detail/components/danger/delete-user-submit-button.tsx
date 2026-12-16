import { TrashIcon } from "lucide-react";
import { useWatch } from "react-hook-form";
import { useFormContext } from "@/components/shared/form";
import FormButton from "@/components/shared/form-button";
import type { DeleteUserFormValues } from "../../schemas/delete-user.schema";

export default function DeleteUserSubmitButton({ email }: { email: string }) {
  const { control, isPending } = useFormContext<DeleteUserFormValues>();
  const confirmation = useWatch({ control, name: "confirmation" });
  const isConfirmed =
    !!email && confirmation.trim().toLowerCase() === email.toLowerCase();

  return (
    <FormButton type="submit" variant="destructive" disabled={!isConfirmed}>
      {!isPending && <TrashIcon />}
      {isPending ? "Deleting account…" : "Delete account"}
    </FormButton>
  );
}
