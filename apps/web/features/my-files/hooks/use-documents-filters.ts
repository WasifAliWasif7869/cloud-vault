import type { Route } from "next";
import { useParams, useRouter } from "next/navigation";
import { parseAsString, useQueryStates } from "nuqs";
import { useDocumentsSection } from "./use-documents-section";

export const useDocumentFilters = () => {
  const params = useParams();
  const router = useRouter();
  const { basePath } = useDocumentsSection();
  const parentId = params.parentId?.toString();
  const [queryFilters, setFilers] = useQueryStates({
    source: parseAsString.withDefault("all"),
    search: parseAsString.withDefault(""),
  });

  const filters = { ...queryFilters, parentId };

  const setParentId = (id: string | null) => {
    if (id) return router.push(`${basePath}/${id}` as Route);
    else router.push(basePath);
  };
  return { filters, setFilers, setParentId };
};
