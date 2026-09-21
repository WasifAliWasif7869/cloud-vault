import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { deleteBrowserBookmark } from "../lib/apis";
import { BOOKMARKS_QUERY_KEY } from "./use-bookmarks";

export const useRemoveBookmark = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (bookmarkId: string) => deleteBrowserBookmark(bookmarkId),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: BOOKMARKS_QUERY_KEY });
    },
    onError: () => toast.error("Could not remove that shortcut."),
  });
};
