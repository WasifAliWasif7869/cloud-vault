"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetProfile } from "@/hooks/use-get-profile";

const getInitials = (name?: string) =>
  name
    ?.split(" ")
    .map((part) => part.charAt(0))
    .join("")
    .slice(0, 2)
    .toUpperCase() ?? "";

export default function ProfileWrapper() {
  const { data, isPending } = useGetProfile();
  const user = data?.user;

  if (isPending) {
    return (
      <div className="flex items-center gap-2">
        <Skeleton className="size-6 rounded-full" />
        <Skeleton className="h-4 w-20" />
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2 min-w-0">
      <Avatar size="sm">
        <AvatarImage src={user?.profileImage} sizes="24px" />
        <AvatarFallback className="bg-accent font-medium text-color-accent-fg">
          {getInitials(user?.name)}
        </AvatarFallback>
      </Avatar>
      <span className="text-sm font-medium truncate">{user?.name}</span>
    </div>
  );
}
