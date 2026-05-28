import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sparkles, User } from "lucide-react";
import Link from "../link";
import { buttonVariants } from "@/components/ui/button";
import SignOut from "./sign-out";

export default function Profile() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger>
        <Avatar className="cursor-pointer">
          <AvatarImage src="" />
          <AvatarFallback>AC</AvatarFallback>
        </Avatar>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        alignOffset={10}
        sideOffset={12}
        className="w-64 p-2"
      >
        <div className="flex items-center gap-3 px-1.5 py-2">
          <Avatar size="lg">
            <AvatarImage src="" />
            <AvatarFallback className="bg-accent text-color-accent-fg font-medium">
              AC
            </AvatarFallback>
          </Avatar>
          <div className="flex flex-col leading-tight">
            <span className="text-sm font-semibold">Alex Carter</span>
            <span className="text-xs text-muted-foreground">
              alex@stash.app
            </span>
          </div>
        </div>
        <DropdownMenuSeparator />
        <DropdownMenuItem className="p-0">
          <Link
            href="/dashboard/settings?section=profile"
            variant="none"
            className={buttonVariants({
              variant: "ghost",
              size: "lg",
              className: "w-full justify-start",
            })}
          >
            <User />
            <span>Profile settings</span>
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem className="p-0">
          <Link
            href="/dashboard/settings?section=billing"
            variant="none"
            className={buttonVariants({
              variant: "ghost",
              size: "lg",
              className: "w-full justify-start",
            })}
          >
            <Sparkles />
            <span>Plans & billing</span>
          </Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <SignOut />
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
