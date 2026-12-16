import {
  createColumnHelper,
  tableFeatures,
} from "@tanstack/react-table";
import type { AdminUser } from "@/features/shared/types/admin";
import PlanBadge from "@/features/shared/components/plan-badge";
import RoleBadge from "@/features/shared/components/role-badge";
import UserStatusBadge from "@/features/shared/components/user-status-badge";
import { formatDate } from "@/lib/date";
import UserCell from "../components/user-cell";
import { PROVIDER_LABEL } from "./users";

export const usersTableFeatures = tableFeatures({});
const columnHelper = createColumnHelper<typeof usersTableFeatures, AdminUser>();

export const usersTableColumns = columnHelper.columns([
  columnHelper.accessor("name", {
    header: "User",
    cell: (info) => <UserCell user={info.row.original} />,
  }),
  columnHelper.accessor((user) => user.plan.name, {
    id: "plan",
    header: "Plan",
    cell: (info) => (
      <PlanBadge
        planId={info.row.original.plan.id}
        name={info.row.original.plan.name}
      />
    ),
  }),
  columnHelper.accessor("suspendedAt", {
    header: "Status",
    cell: (info) => <UserStatusBadge user={info.row.original} />,
  }),
  columnHelper.accessor("role", {
    header: "Role",
    cell: (info) => <RoleBadge role={info.getValue()} />,
  }),
  columnHelper.accessor("provider", {
    header: "Sign-in",
    cell: (info) => (
      <span className="text-muted-foreground">
        {PROVIDER_LABEL[info.getValue()]}
      </span>
    ),
  }),
  columnHelper.accessor("createdAt", {
    header: "Joined",
    cell: (info) => {
      const createdAt = info.getValue();
      return (
        <span className="text-muted-foreground tabular-nums">
          {createdAt ? formatDate(createdAt, "MMM d, yyyy") : "—"}
        </span>
      );
    },
  }),
]);
