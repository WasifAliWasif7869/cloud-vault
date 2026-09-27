import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { apiErrorMessage, importHomeFiles } from "../lib/apis";
import { getSessionId } from "../lib/rbi-session";
import { BROWSER_HOME_QUERY_KEY } from "./use-browser-home";

export const useAddToHome = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (documentId: string) =>
      importHomeFiles(getSessionId()!, [documentId]),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: BROWSER_HOME_QUERY_KEY });
      toast.success("Added to Home › CloudVault.");
    },
    onError: (error) =>
      toast.error(
        apiErrorMessage(error, "Could not add that file to the browser."),
      ),
  });
};
