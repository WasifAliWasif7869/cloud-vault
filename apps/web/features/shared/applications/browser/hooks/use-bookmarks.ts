import { useQuery } from "@tanstack/react-query";
import { listBrowserBookmarks } from "../lib/apis";

export const BOOKMARKS_QUERY_KEY = ["browser", "bookmarks"];

export const useBookmarks = () =>
  useQuery({
    queryKey: BOOKMARKS_QUERY_KEY,
    queryFn: listBrowserBookmarks,
  });
