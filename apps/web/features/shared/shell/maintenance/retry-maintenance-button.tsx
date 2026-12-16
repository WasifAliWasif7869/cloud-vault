"use client";

import Loader from "@/components/shared/loader";
import { PUBLIC_SETTINGS_QUERY_KEY } from "@/hooks/use-public-settings";
import { Button } from "@cloudvault/ui/components/button";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { RotateCw } from "lucide-react";

export default function RetryMaintenanceButton() {
  const queryClient = useQueryClient();
  const { mutate, isPending } = useMutation({
    mutationFn: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: PUBLIC_SETTINGS_QUERY_KEY }),
        queryClient.invalidateQueries({ queryKey: ["profile", "info"] }),
      ]);
    },
  });

  return (
    <Button
      variant="secondary"
      className="mt-2"
      disabled={isPending}
      aria-busy={isPending || undefined}
      onClick={() => mutate()}
    >
      {isPending ? <Loader className="grow-0" /> : <RotateCw />}
      Try again
    </Button>
  );
}
