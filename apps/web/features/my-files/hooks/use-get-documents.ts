import { get } from "@/lib/axios";
import { useQuery } from "@tanstack/react-query";

export const useGetDocuments = () => {
  return useQuery({
    queryKey: ["documents-list"],
    queryFn: () => {
      return get(`/documents`);
    },
  });
};
