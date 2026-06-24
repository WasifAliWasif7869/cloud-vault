import { ROUTES } from "@/lib/routes";
import { useParams, useRouter } from "next/navigation";
import { parseAsString, useQueryStates } from "nuqs";

export const useDocumentFilters = () => {
  const params = useParams();
  const router = useRouter();
  const parentId = params.parentId?.toString();
  const [queryFilters, setFilers] = useQueryStates({
    source: parseAsString.withDefault("all"),
    search: parseAsString.withDefault(""),
  });

  const filters = { ...queryFilters, parentId };

  const setParentId = (id: string | null) => {
    if (id) return router.push(`${ROUTES.MY_FILES}/${id}`);
    else router.push(`${ROUTES.MY_FILES}`);
  };
  return { filters, setFilers, setParentId };
};
