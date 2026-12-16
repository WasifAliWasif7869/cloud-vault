"use client";

import SelectMenu from "@/components/shared/select-menu";
import { useUsersFilters } from "../hooks/use-users-filters";
import {
  PLAN_FILTER_OPTIONS,
  ROLE_FILTER_OPTIONS,
  STATUS_FILTER_OPTIONS,
} from "../lib/users";

export default function UserFilterMenus() {
  const { filters, setFilters } = useUsersFilters();

  return (
    <div className="flex flex-wrap items-center gap-2">
      <SelectMenu
        aria-label="Filter by plan"
        value={filters.plan}
        options={PLAN_FILTER_OPTIONS}
        onValueChange={(plan) =>
          setFilters({ plan: plan === "all" ? null : plan, page: null })
        }
        className="w-36"
      />
      <SelectMenu
        aria-label="Filter by status"
        value={filters.status}
        options={STATUS_FILTER_OPTIONS}
        onValueChange={(status) =>
          setFilters({ status: status === "all" ? null : status, page: null })
        }
        className="w-36"
      />
      <SelectMenu
        aria-label="Filter by role"
        value={filters.role}
        options={ROLE_FILTER_OPTIONS}
        onValueChange={(role) =>
          setFilters({ role: role === "all" ? null : role, page: null })
        }
        className="w-36"
      />
    </div>
  );
}
