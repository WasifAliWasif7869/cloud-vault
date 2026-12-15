import { STORAGE_USAGE_QUERY_KEY } from "@/hooks/use-get-storage-usage";
import { useQueryClient } from "@tanstack/react-query";
import { useGetDocuments } from "./use-get-documents";

export function useRefreshFiles() {
  const queryClient = useQueryClient();
  const { refetch, isFetching, isPlaceholderData } = useGetDocuments();

  const refresh = async () => {
    await Promise.all([
      refetch(),
      queryClient.invalidateQueries({ queryKey: STORAGE_USAGE_QUERY_KEY }),
    ]);
  };

  return { refresh, isRefreshing: isFetching && !isPlaceholderData };
}
