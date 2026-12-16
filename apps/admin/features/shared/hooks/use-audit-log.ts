import { get } from "@/lib/axios";
import { DEFAULT_PAGE_SIZE } from "@/lib/constants";
import { ADMIN_QUERY_KEY } from "@/lib/query-keys";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import type {
  AuditLogApiResponse,
  AuditTargetType,
} from "../types/audit";

export interface AuditLogParams {
  targetType?: AuditTargetType;
  targetId?: string;
  page: number;
  pageSize?: number;
}

export const useAuditLog = ({
  pageSize = DEFAULT_PAGE_SIZE,
  ...filters
}: AuditLogParams) => {
  const params = { ...filters, pageSize };

  return useQuery({
    queryKey: [...ADMIN_QUERY_KEY, "audit-log", params],
    queryFn: async () => {
      const response = await get<AuditLogApiResponse>("/admin/audit-log", {
        params,
      });
      return response.data;
    },
    placeholderData: keepPreviousData,
  });
};
