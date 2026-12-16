import { parseAsInteger, parseAsStringLiteral, useQueryStates } from "nuqs";
import { AUDIT_TARGET_TYPES } from "@/features/shared/types/audit";

const TARGET_FILTER_VALUES = ["all", ...AUDIT_TARGET_TYPES] as const;

export const useAuditLogFilters = () => {
  const [filters, setFilters] = useQueryStates({
    targetType: parseAsStringLiteral(TARGET_FILTER_VALUES).withDefault("all"),
    page: parseAsInteger.withDefault(1),
  });

  return { filters, setFilters };
};
