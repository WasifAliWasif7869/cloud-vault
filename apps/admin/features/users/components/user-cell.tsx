import NextLink from "next/link";
import type { Route } from "next";
import UserAvatar from "@/components/shared/user-avatar";
import type { AdminUser } from "@/features/shared/types/admin";

export default function UserCell({ user }: { user: AdminUser }) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <UserAvatar name={user.name} src={user.profileImage} />
      <div className="flex min-w-0 flex-col leading-tight">
        <NextLink
          href={`/users/${user.id}` as Route}
          className="truncate font-medium text-foreground-strong after:absolute after:inset-0 hover:underline focus-visible:outline-none"
        >
          {user.name}
        </NextLink>
        <span className="truncate text-xs text-muted-foreground">
          {user.email}
        </span>
      </div>
    </div>
  );
}
