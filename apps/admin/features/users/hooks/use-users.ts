import { get } from "@/lib/axios";
import { DEFAULT_PAGE_SIZE } from "@/lib/constants";
import { ADMIN_QUERY_KEY } from "@/lib/query-keys";
import type {
  AdminUser,
  PaginatedResponse,
} from "@/features/shared/types/admin";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useUsersFilters } from "./use-users-filters";

interface UsersApiResponse extends PaginatedResponse {
  users: AdminUser[];
}

const allToUndefined = <T extends string>(value: T) =>
  value === "all" ? undefined : value;

export const useUsers = () => {
  const { filters } = useUsersFilters();
  const params = {
    q: filters.q || undefined,
    plan: allToUndefined(filters.plan),
    status: allToUndefined(filters.status),
    role: allToUndefined(filters.role),
    page: filters.page,
    pageSize: DEFAULT_PAGE_SIZE,
  };

  return useQuery({
    queryKey: [...ADMIN_QUERY_KEY, "users", params],
    queryFn: async () => {
      const response = await get<UsersApiResponse>("/admin/users", { params });
      return response.data;
    },
    placeholderData: keepPreviousData,
  });
};
