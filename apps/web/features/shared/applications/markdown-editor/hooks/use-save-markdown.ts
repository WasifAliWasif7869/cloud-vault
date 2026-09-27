import { DocumentItem } from "@/features/shared/types/documents";
import { put } from "@/lib/axios";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { markdownQueryKey } from "./use-markdown-source";

export const useSaveMarkdown = (document: DocumentItem) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (markdown: string) => {
      const formData = new FormData();
      formData.append(
        "content",
        new Blob([markdown], { type: "text/markdown" }),
        document.name,
      );
      return put<BaseApiResponse>(
        `/documents/${document.documentId}/content`,
        formData,
      );
    },
    onSuccess: (_response, markdown) => {
      queryClient.setQueryData(markdownQueryKey(document.documentId), markdown);
    },
  });
};
