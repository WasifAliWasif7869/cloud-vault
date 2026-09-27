import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { apiErrorMessage, saveHomeFile } from "../lib/apis";
import { getSessionId } from "../lib/rbi-session";
import { showTransferToast } from "../lib/transfers";

export const useSaveHomeFile = () =>
  useMutation({
    mutationFn: (path: string) => saveHomeFile(getSessionId()!, path),
    onSuccess: ({ transferId, name, size }) =>
      showTransferToast({
        transferId,
        name,
        loaded: 0,
        total: size,
        status: "transferring",
      }),
    onError: (error) =>
      toast.error(
        apiErrorMessage(error, "Could not save that file to CloudVault."),
      ),
  });
