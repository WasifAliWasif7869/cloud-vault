"use client";

import { Button } from "@cloudvault/ui/components/button";
import { EraserIcon } from "lucide-react";
import { toast } from "sonner";
import { useUpdateUser } from "../../hooks/use-update-user";
import { useUserDetail } from "../../hooks/use-user-detail";

export default function ClearOverridesButton() {
  const { data } = useUserDetail();
  const { mutate, isPending } = useUpdateUser();
  const hasOverrides = Object.keys(data?.limitOverrides ?? {}).length > 0;

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      disabled={!hasOverrides || isPending}
      onClick={() =>
        mutate(
          { limitOverrides: {} },
          { onSuccess: () => toast.success("Back to the plan's limits.") },
        )
      }
    >
      <EraserIcon />
      {isPending ? "Clearing…" : "Clear overrides"}
    </Button>
  );
}
