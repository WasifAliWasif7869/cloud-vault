import { useBrowserStore } from "@/stores/use-browser-store";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { apiErrorMessage, importHomeFiles } from "../lib/apis";
import type { PickedFile } from "../lib/files";
import { getSessionId, sendBrowserInput } from "../lib/rbi-session";

export const useChooseFiles = () => {
  const setFileChooser = useBrowserStore((state) => state.setFileChooser);

  return useMutation({
    mutationFn: async ({ id, files }: { id: string; files: PickedFile[] }) => {
      const documentIds = files.flatMap((file) =>
        file.kind === "cloudvault" ? [file.documentId] : [],
      );
      const imported = documentIds.length
        ? await importHomeFiles(getSessionId()!, documentIds)
        : [];
      const homePaths = files.flatMap((file) =>
        file.kind === "home" ? [file.path] : [],
      );
      sendBrowserInput({
        type: "chooseFiles",
        id,
        paths: [...homePaths, ...imported],
      });
    },
    onSuccess: () => setFileChooser(null),
    onError: (error) =>
      toast.error(apiErrorMessage(error, "Could not attach those files.")),
  });
};
