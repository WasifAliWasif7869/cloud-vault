"use client";

import { Badge } from "@cloudvault/ui/components/badge";
import { Card } from "@cloudvault/ui/components/card";
import UserAvatar from "@/components/shared/user-avatar";
import PlanBadge from "@/features/shared/components/plan-badge";
import RoleBadge from "@/features/shared/components/role-badge";
import UserStatusBadge from "@/features/shared/components/user-status-badge";
import { PROVIDER_LABEL } from "@/features/users/lib/users";
import { formatDate, formatRelativeTime } from "@/lib/date";
import { useIsSelf } from "../../hooks/use-is-self";
import { useUserDetail } from "../../hooks/use-user-detail";
import SuspensionNotice from "./suspension-notice";

export default function ProfileHeader() {
  const { data } = useUserDetail();
  const isSelf = useIsSelf();
  if (!data) return null;
  const { user, tourCompletedAt } = data;

  return (
    <Card className="gap-4 p-5">
      <div className="flex flex-wrap items-center gap-4">
        <UserAvatar
          name={user.name}
          src={user.profileImage}
          size="lg"
          className="size-14 text-lg"
        />
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="truncate text-xl">{user.name}</h1>
            {isSelf && <Badge variant="outline">You</Badge>}
          </div>
          <span className="truncate text-sm text-muted-foreground select-all">
            {user.email}
          </span>
          <div className="flex flex-wrap items-center gap-1.5 pt-1">
            <PlanBadge planId={user.plan.id} name={user.plan.name} />
            <UserStatusBadge user={user} />
            <RoleBadge role={user.role} />
            <Badge variant="outline">{PROVIDER_LABEL[user.provider]}</Badge>
          </div>
        </div>
        <dl className="grid grid-cols-[auto_auto] gap-x-4 gap-y-1 text-xs">
          <dt className="text-muted-foreground">Joined</dt>
          <dd className="text-foreground tabular-nums">
            {user.createdAt ? formatDate(user.createdAt, "MMM d, yyyy") : "—"}
          </dd>
          <dt className="text-muted-foreground">Product tour</dt>
          <dd className="text-foreground">
            {tourCompletedAt ? formatRelativeTime(tourCompletedAt) : "Not finished"}
          </dd>
          <dt className="text-muted-foreground">User ID</dt>
          <dd className="font-mono text-foreground select-all">{user.id}</dd>
        </dl>
      </div>
      <SuspensionNotice />
    </Card>
  );
}
