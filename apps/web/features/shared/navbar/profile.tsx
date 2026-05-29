"use client";

import {
  ActionMenu,
  ActionMenuContent,
  ActionMenuItem,
  ActionMenuSeparator,
  ActionMenuTrigger,
} from "@/components/shared/action-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useGetProfile } from "@/hooks/use-get-profile";
import { ROUTES } from "@/lib/routes";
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
  const { data } = useGetProfile();
  const user = data?.user;
  const initials = getInitials(user?.name);

  return (
    <ActionMenu>
      <ActionMenuTrigger>
        <Avatar className="cursor-pointer">
          <AvatarImage src="" />
          <AvatarFallback>{initials}</AvatarFallback>
        </Avatar>
      </ActionMenuTrigger>
      <ActionMenuContent alignOffset={10} sideOffset={12} className="w-64 p-2">
        <div className="flex items-center gap-3 px-1.5 py-2">
          <Avatar size="lg">
            <AvatarImage src="" />
            <AvatarFallback className="bg-accent text-color-accent-fg font-medium">
              {initials}
            </AvatarFallback>
          </Avatar>
          <div className="flex flex-col leading-tight">
            <span className="text-sm font-semibold">{user?.name}</span>
            <span className="text-xs text-muted-foreground">{user?.email}</span>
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
