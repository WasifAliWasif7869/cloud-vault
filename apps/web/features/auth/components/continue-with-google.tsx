"use client";

import GoogleIcon from "@/components/icons/google-icon";
import Loader from "@/components/shared/loader";
import { Button } from "@/components/ui/button";
import useContinueWithGoogle from "../hooks/use-continue-with-google";

export default function ContinueWithGoogleButton() {
  const mutation = useContinueWithGoogle();

  return (
    <Button
      variant="outline"
      size="xl"
      className="w-full"
      disabled={mutation.isPending}
      aria-busy={mutation.isPending || undefined}
      onClick={() => mutation.mutate()}
    >
      {mutation.isPending ? (
        <Loader className="grow-0" />
      ) : (
        <GoogleIcon className="size-5" />
      )}
      Continue with Google
    </Button>
  );
}
