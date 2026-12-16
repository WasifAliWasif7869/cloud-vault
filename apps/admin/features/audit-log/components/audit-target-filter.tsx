"use client";

import SelectMenu from "@/components/shared/select-menu";
import { AUDIT_TARGET_FILTER_OPTIONS } from "@/features/shared/lib/audit";
import { useAuditLogFilters } from "../hooks/use-audit-log-filters";

export default function AuditTargetFilter() {
  const { filters, setFilters } = useAuditLogFilters();

  return (
    <SelectMenu
      aria-label="Filter by target"
      prefix="Show"
      value={filters.targetType}
      options={AUDIT_TARGET_FILTER_OPTIONS}
      onValueChange={(targetType) =>
        setFilters({
          targetType: targetType === "all" ? null : targetType,
          page: null,
        })
      }
      className="w-48"
    />
  );
}
