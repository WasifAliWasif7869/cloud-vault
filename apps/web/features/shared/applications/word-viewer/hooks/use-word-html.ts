import { MAX_PREVIEW_BYTES } from "@/features/shared/common/documents/lib/document-kind";
import { DocumentItem } from "@/features/shared/types/documents";
import { useQuery } from "@tanstack/react-query";
import mammoth from "mammoth";
import { sanitizeHtml } from "../lib/sanitize-html";

export const useWordHtml = (document: DocumentItem) =>
  useQuery({
    queryKey: ["document-html", document.documentId],
    networkMode: "offlineFirst",
    queryFn: async () => {
      const response = await fetch(document.fileUri!, {
        credentials: "include",
      });
      if (!response.ok) {
        throw new Error(`Couldn't load ${document.name} (${response.status})`);
      }
      const { value } = await mammoth.convertToHtml({
        arrayBuffer: await response.arrayBuffer(),
      });
      return sanitizeHtml(value);
    },
    enabled: document.size <= MAX_PREVIEW_BYTES,
    staleTime: Infinity,
  });
