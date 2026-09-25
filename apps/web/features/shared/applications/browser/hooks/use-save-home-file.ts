import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { saveHomeFile } from "../lib/apis";
import { getSessionId } from "../lib/rbi-session";

export const useSaveHomeFile = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (path: string) => saveHomeFile(getSessionId()!, path),
    onSuccess: async (result) => {
      await queryClient.invalidateQueries({ queryKey: ["documents-list"] });
      toast.success(
        result.status === "exist"
          ? "This file is already in CloudVault."
          : "Saved to CloudVault.",
      );
    },
    onError: () => toast.error("Could not save that file to CloudVault."),
  });
};
