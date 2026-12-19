import { DocumentItem } from "@/features/shared/types/documents";
import { useQuery } from "@tanstack/react-query";

export const markdownQueryKey = (documentId: string) => [
  "document-markdown",
  documentId,
];

export const useMarkdownSource = (document: DocumentItem) =>
  useQuery({
    queryKey: markdownQueryKey(document.documentId),
    networkMode: "offlineFirst",
    queryFn: async () => {
      const response = await fetch(document.fileUri!, {
        credentials: "include",
      });
      if (!response.ok) {
        throw new Error(`Couldn't load ${document.name} (${response.status})`);
      }
      return response.text();
    },
    staleTime: Infinity,
  });
