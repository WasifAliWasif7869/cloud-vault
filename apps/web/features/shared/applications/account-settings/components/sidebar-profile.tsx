"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@cloudvault/ui/components/avatar";
import { useGetProfile } from "@/hooks/use-get-profile";
import { getInitials } from "@/lib/string";

export default function SidebarProfile() {
  const { data } = useGetProfile();
  const user = data?.user;

  return (
    <div className="flex flex-col items-center gap-3 p-4">
      <Avatar size="lg" className="size-24">
        <AvatarImage src={user?.profileImage} sizes="96px" />
        <AvatarFallback className="text-2xl font-semibold">
          {getInitials(user?.name)}
        </AvatarFallback>
      </Avatar>
      <div className="flex w-full min-w-0 flex-col items-center gap-0.5">
        <span className="w-full truncate text-center text-sm font-semibold">
          {user?.name}
        </span>
        <span className="w-full truncate text-center text-xs text-muted-foreground">
          {user?.email}
        </span>
      </div>
    </div>
  );
}
