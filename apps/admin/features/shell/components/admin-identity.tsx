"use client";

import UserAvatar from "@/components/shared/user-avatar";
import { useAdminSession } from "@/hooks/use-admin-session";

export default function AdminIdentity() {
  const { data } = useAdminSession();
  const user = data?.user;

  return (
    <div className="flex min-w-0 items-center gap-2.5">
      <UserAvatar name={user?.name} src={user?.profileImage} size="sm" />
      <div className="hidden min-w-0 flex-col leading-tight md:flex">
        <span className="truncate text-sm font-medium text-foreground-strong">
          {user?.name}
        </span>
        <span className="truncate text-xs text-muted-foreground">
          {user?.email}
        </span>
      </div>
    </div>
  );
}
