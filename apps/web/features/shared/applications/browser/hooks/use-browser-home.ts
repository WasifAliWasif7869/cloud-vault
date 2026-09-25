import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { listBrowserHome } from "../lib/apis";
import { getSessionId } from "../lib/rbi-session";

export const BROWSER_HOME_QUERY_KEY = ["browser", "home"];

export const useBrowserHome = (path: string) => {
  const sessionId = getSessionId();

  return useQuery({
    queryKey: [...BROWSER_HOME_QUERY_KEY, sessionId, path],
    queryFn: () => listBrowserHome(sessionId!, path),
    enabled: Boolean(sessionId),
    placeholderData: keepPreviousData,
  });
};
