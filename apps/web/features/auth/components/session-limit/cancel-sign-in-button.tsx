"use client";

import { Button } from "@cloudvault/ui/components/button";
import { useFormContext } from "@/components/shared/form";
import { useCancelSignIn } from "../../hooks/use-cancel-sign-in";

export default function CancelSignInButton() {
  const { disabled } = useFormContext();
  const { mutate, isPending } = useCancelSignIn();

  return (
    <Button
      type="button"
      variant="outline"
      onClick={() => mutate()}
      disabled={disabled || isPending}
    >
      Cancel sign-in
    </Button>
  );
}
