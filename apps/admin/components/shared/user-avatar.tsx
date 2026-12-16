import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@cloudvault/ui/components/avatar";
import type { ComponentProps } from "react";
import { getInitials } from "@/lib/string";

export default function UserAvatar({
  name,
  src,
  size = "default",
  className,
}: {
  name?: string;
  src?: string | null;
  size?: ComponentProps<typeof Avatar>["size"];
  className?: string;
}) {
  return (
    <Avatar size={size} className={className}>
      <AvatarImage src={src} sizes="80px" />
      <AvatarFallback className="font-medium">{getInitials(name)}</AvatarFallback>
    </Avatar>
  );
}
