"use client";

import {
  ActionMenu,
  ActionMenuContent,
  ActionMenuItem,
  ActionMenuSeparator,
  ActionMenuTrigger,
} from "@/components/shared/action-menu";
import { Image } from "@/components/shared/image";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetProfile } from "@/hooks/use-get-profile";
import { PLAN_BADGE_VARIANT } from "@/lib/plans";
import { ROUTES } from "@/lib/routes";
import { cn } from "@/lib/utils";
import { Sparkles, User } from "lucide-react";
import SignOut from "./sign-out";

const AVATAR_BASE_CLASSES =
  "group/avatar relative shrink-0 overflow-hidden rounded-full select-none after:absolute after:inset-0 after:z-10 after:rounded-full after:border after:border-border after:mix-blend-darken dark:after:mix-blend-lighten";

const getInitials = (name?: string) =>
  name
    ?.split(" ")
    .map((part) => part.charAt(0))
    .join("")
    .slice(0, 2)
    .toUpperCase() ?? "";

export default function Profile() {
  const { data, isPending } = useGetProfile();
  const user = data?.user;
  const initials = getInitials(user?.name);

  if (isPending) {
    return <Skeleton className="size-8 rounded-full" />;
  }

  return (
    <ActionMenu>
      <ActionMenuTrigger>
        <div className={cn(AVATAR_BASE_CLASSES, "size-8 cursor-pointer")}>
          {user?.profileImage ? (
            <Image
              src={user.profileImage}
              alt=""
              sizes="32px"
              className="object-cover"
            >
              <span className="absolute inset-0 flex items-center justify-center bg-muted text-sm text-muted-foreground">
                {initials}
              </span>
            </Image>
          ) : (
            <span className="absolute inset-0 flex items-center justify-center bg-muted text-sm text-muted-foreground">
              {initials}
            </span>
          )}
        </div>
      </ActionMenuTrigger>
      <ActionMenuContent alignOffset={10} sideOffset={12} className="w-64 p-2">
        <div className="flex items-center gap-3 px-1.5 py-2">
          <div className={cn(AVATAR_BASE_CLASSES, "size-10")}>
            {user?.profileImage ? (
              <Image
                src={user.profileImage}
                alt=""
                sizes="40px"
                className="object-cover"
              >
                <span className="absolute inset-0 flex items-center justify-center bg-accent text-sm font-medium text-color-accent-fg">
                  {initials}
                </span>
              </Image>
            ) : (
              <span className="absolute inset-0 flex items-center justify-center bg-accent text-sm font-medium text-color-accent-fg">
                {initials}
              </span>
            )}
          </div>
          <div className="flex min-w-0 flex-1 flex-col leading-tight">
            <div className="flex items-center gap-1.5">
              <span className="text-sm font-semibold truncate min-w-0">
                {user?.name}
              </span>
              {user?.subscription?.name && (
                <Badge
                  variant={PLAN_BADGE_VARIANT[user.subscription.id]}
                  className="shrink-0"
                >
                  {user.subscription.name}
                </Badge>
              )}
            </div>
            <span className="text-xs text-muted-foreground truncate">
              {user?.email}
            </span>
          </div>
        </div>
        <ActionMenuSeparator />
        <ActionMenuItem
          component="link"
          href={ROUTES.DASHBOARD_SETTINGS_PROFILE}
        >
          <User />
          <span>Profile settings</span>
        </ActionMenuItem>
        <ActionMenuItem
          component="link"
          href={ROUTES.DASHBOARD_SETTINGS_BILLING}
        >
          <Sparkles />
          <span>Plans & billing</span>
        </ActionMenuItem>
        <ActionMenuSeparator />
        <SignOut />
      </ActionMenuContent>
    </ActionMenu>
  );
}
