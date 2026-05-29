"use client";

import {
  ActionMenu,
  ActionMenuContent,
  ActionMenuItem,
  ActionMenuSeparator,
  ActionMenuTrigger,
} from "@/components/shared/action-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetProfile } from "@/hooks/use-get-profile";
import { PLAN_BADGE_CLASS } from "@/lib/plans";
import { ROUTES } from "@/lib/routes";
import { cn } from "@/lib/utils";
import { Sparkles, User } from "lucide-react";
import SignOut from "./sign-out";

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
        <Avatar className="cursor-pointer">
          <AvatarImage src={user?.profileImage ?? ""} />
          <AvatarFallback>{initials}</AvatarFallback>
        </Avatar>
      </ActionMenuTrigger>
      <ActionMenuContent alignOffset={10} sideOffset={12} className="w-64 p-2">
        <div className="flex items-center gap-3 px-1.5 py-2">
          <Avatar size="lg" className="shrink-0">
            <AvatarImage src={user?.profileImage ?? ""} />
            <AvatarFallback className="bg-accent text-color-accent-fg font-medium">
              {initials}
            </AvatarFallback>
          </Avatar>
          <div className="flex min-w-0 flex-1 flex-col leading-tight">
            <div className="flex items-center gap-1.5">
              <span className="text-sm font-semibold truncate min-w-0">
                {user?.name}
              </span>
              {user?.subscription?.name && (
                <Badge
                  className={cn(
                    "shrink-0",
                    PLAN_BADGE_CLASS[user.subscription.id],
                  )}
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
