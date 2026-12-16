"use client";

import { Button } from "@cloudvault/ui/components/button";
import { FolderDown, Loader2 } from "lucide-react";
import { useAddToHome } from "../../hooks/use-add-to-home";

export default function AddToHomeButton({
  documentId,
  name,
}: {
  documentId: string;
  name: string;
}) {
  const { mutate, isPending, isSuccess } = useAddToHome();

  return (
    <Button
      size="sm"
      variant="ghost"
      disabled={isPending || isSuccess}
      aria-label={`Add ${name} to Home`}
      onClick={() => mutate(documentId)}
      className="shrink-0 opacity-0 group-hover/row:opacity-100 focus-visible:opacity-100 disabled:opacity-100"
    >
      {isPending ? <Loader2 className="animate-spin" /> : <FolderDown />}
      <span>{isSuccess ? "Added" : "Add to Home"}</span>
    </Button>
  );
}
