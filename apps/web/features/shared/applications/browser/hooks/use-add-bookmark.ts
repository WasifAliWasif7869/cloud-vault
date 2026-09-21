import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { createBrowserBookmark, type BookmarkPayload } from "../lib/apis";
import { BOOKMARKS_QUERY_KEY } from "./use-bookmarks";

export const useAddBookmark = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: BookmarkPayload) => createBrowserBookmark(payload),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: BOOKMARKS_QUERY_KEY });
    },
    onError: () => toast.error("Could not save that shortcut."),
  });
};
