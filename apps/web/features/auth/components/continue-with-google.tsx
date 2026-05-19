"use client";
import GoogleIcon from "@/components/icons/google-icon";
import { Button } from "@/components/ui/button";
import useContinueWithGoogle from "../hooks/use-continue-with-google";

export default function ContinueWithGoogleButton() {
  const mutation = useContinueWithGoogle();

  return (
    <Button
      variant="outline"
      size="lg"
      className="w-full"
      disabled={mutation.isPending}
      onClick={() => mutation.mutate()}
    >
      <GoogleIcon /> Continue With Google
    </Button>
  );
}
