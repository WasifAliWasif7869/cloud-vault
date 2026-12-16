"use client";

import GoogleIcon from "@/components/icons/google-icon";
import Loader from "@/components/shared/loader";
import { Button } from "@cloudvault/ui/components/button";
import useContinueWithGoogle, {
  useIsContinueWithGooglePending,
} from "../hooks/use-continue-with-google";

export default function ContinueWithGoogleButton() {
  const { mutate } = useContinueWithGoogle();
  const isPending = useIsContinueWithGooglePending();

  return (
    <Button
      variant="outline"
      size="xl"
      className="w-full"
      disabled={isPending}
      aria-busy={isPending || undefined}
      onClick={() => mutate()}
    >
      {isPending ? (
        <Loader className="grow-0" />
      ) : (
        <GoogleIcon className="size-5" />
      )}
      Continue with Google
    </Button>
  );
}
