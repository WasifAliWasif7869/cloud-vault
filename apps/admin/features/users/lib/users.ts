import type { SelectOption } from "@/components/shared/select-menu";
import type { AdminUser } from "@/features/shared/types/admin";

export const PLAN_FILTER_VALUES = ["all", "free", "pro", "premium"] as const;
export const STATUS_FILTER_VALUES = ["all", "active", "suspended"] as const;
export const ROLE_FILTER_VALUES = ["all", "user", "admin"] as const;

export type PlanFilter = (typeof PLAN_FILTER_VALUES)[number];
export type StatusFilter = (typeof STATUS_FILTER_VALUES)[number];
export type RoleFilter = (typeof ROLE_FILTER_VALUES)[number];

export const PLAN_FILTER_OPTIONS: SelectOption<PlanFilter>[] = [
  { value: "all", label: "All plans" },
  { value: "free", label: "Free" },
  { value: "pro", label: "Pro" },
  { value: "premium", label: "Premium" },
];

export const STATUS_FILTER_OPTIONS: SelectOption<StatusFilter>[] = [
  { value: "all", label: "Any status" },
  { value: "active", label: "Active" },
  { value: "suspended", label: "Suspended" },
];

export const ROLE_FILTER_OPTIONS: SelectOption<RoleFilter>[] = [
  { value: "all", label: "Any role" },
  { value: "user", label: "Users" },
  { value: "admin", label: "Admins" },
];

export const PROVIDER_LABEL: Record<AdminUser["provider"], string> = {
  password: "Email",
  google: "Google",
};

export const SEARCH_DEBOUNCE_MS = 300;
