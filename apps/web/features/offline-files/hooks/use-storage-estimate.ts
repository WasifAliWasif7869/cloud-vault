import { useQuery } from "@tanstack/react-query";

export const useStorageEstimate = () =>
  useQuery({
    queryKey: ["offline-files", "storage-estimate"],
    queryFn: () => navigator.storage.estimate(),
    networkMode: "always",
  });
