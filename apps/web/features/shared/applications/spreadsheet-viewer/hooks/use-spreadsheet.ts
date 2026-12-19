import {
  isCsvDocument,
  MAX_PREVIEW_BYTES,
} from "@/features/shared/common/documents/lib/document-kind";
import { DocumentItem } from "@/features/shared/types/documents";
import { useQuery } from "@tanstack/react-query";
import { parseSpreadsheet } from "../lib/parse-spreadsheet";

export const useSpreadsheet = (document: DocumentItem) =>
  useQuery({
    queryKey: ["document-sheets", document.documentId],
    networkMode: "offlineFirst",
    queryFn: async () => {
      const response = await fetch(document.fileUri!, {
        credentials: "include",
      });
      if (!response.ok) {
        throw new Error(`Couldn't load ${document.name} (${response.status})`);
      }
      return parseSpreadsheet(
        await response.arrayBuffer(),
        isCsvDocument(document) ? "csv" : "workbook",
      );
    },
    enabled: document.size <= MAX_PREVIEW_BYTES,
    staleTime: Infinity,
  });
