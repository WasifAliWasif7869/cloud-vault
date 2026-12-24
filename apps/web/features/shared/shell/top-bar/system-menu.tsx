"use client";

import {
  ActionMenu,
  ActionMenuContent,
  ActionMenuSeparator,
  ActionMenuTrigger,
} from "@/components/shared/action-menu";
import { Image } from "@cloudvault/ui/components/image";
import { Badge } from "@cloudvault/ui/components/badge";
import { Skeleton } from "@cloudvault/ui/components/skeleton";
import { useGetProfile } from "@/hooks/use-get-profile";
import { PLAN_BADGE_VARIANT } from "@/lib/plans";
import { cn } from "@/lib/utils";
import AccountSettingsMenuItem from "./account-settings-menu-item";
import AdminPortalMenuItem from "./admin-portal-menu-item";
import SignOut from "./sign-out";
import TakeTourMenuItem from "./take-tour-menu-item";
import ThemeMenuItem from "./theme-menu-item";

const AVATAR_BASE_CLASSES =
  "group/avatar relative shrink-0 overflow-hidden rounded-full select-none after:absolute after:inset-0 after:z-10 after:rounded-full after:border after:border-border after:mix-blend-darken dark:after:mix-blend-lighten";

const getInitials = (name?: string) =>
  name
    ?.split(" ")
    .map((part) => part.charAt(0))
    .join("")
    .slice(0, 2)
    .toUpperCase() ?? "";

export default function SystemMenu() {
  const { data, isPending } = useGetProfile();
  const user = data?.user;
  const initials = getInitials(user?.name);

  if (isPending) {
    return <Skeleton className="size-5 rounded-full" />;
  }

  return (
    <ActionMenu>
      <ActionMenuTrigger data-tour="account-menu" aria-label="Account menu">
        <div className={cn(AVATAR_BASE_CLASSES, "size-5 cursor-pointer")}>
          {user?.profileImage ? (
            <Image
              src={user.profileImage}
              alt=""
              sizes="20px"
              className="object-cover"
            >
              <span className="absolute inset-0 flex items-center justify-center bg-muted text-[0.6rem] text-muted-foreground">
                {initials}
              </span>
            </Image>
          ) : (
            <span className="absolute inset-0 flex items-center justify-center bg-muted text-[0.6rem] text-muted-foreground">
              {initials}
            </span>
          )}
        </div>
      </ActionMenuTrigger>
      <ActionMenuContent alignOffset={-25} sideOffset={12} className="w-64 p-2">
        <div className="flex items-center gap-3 px-1.5 py-2">
          <div className={cn(AVATAR_BASE_CLASSES, "size-10")}>
            {user?.profileImage ? (
              <Image
                src={user.profileImage}
                alt=""
                sizes="40px"
                className="object-cover"
              >
                <span className="absolute inset-0 flex items-center justify-center bg-accent text-sm font-medium text-accent-foreground">
                  {initials}
                </span>
              </Image>
            ) : (
              <span className="absolute inset-0 flex items-center justify-center bg-accent text-sm font-medium text-accent-foreground">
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
        <AccountSettingsMenuItem />
        <AdminPortalMenuItem />
        <ThemeMenuItem />
        <TakeTourMenuItem />
        <SignOut />
      </ActionMenuContent>
    </ActionMenu>
  );
}
