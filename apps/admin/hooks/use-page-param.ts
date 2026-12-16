import { parseAsInteger, useQueryState } from "nuqs";

export const usePageParam = (queryKey = "page") => {
  const [page, setPage] = useQueryState(
    queryKey,
    parseAsInteger.withDefault(1),
  );

  return { page: Math.max(1, page), setPage };
};
