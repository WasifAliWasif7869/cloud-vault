import {
  ActionMenu,
  ActionMenuContent,
  ActionMenuItem,
  ActionMenuSeparator,
  ActionMenuTrigger,
} from "@/components/shared/action-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ROUTES } from "@/lib/routes";
import { Sparkles, User } from "lucide-react";
import SignOut from "./sign-out";

export default function Profile() {
  return (
    <ActionMenu>
      <ActionMenuTrigger>
        <Avatar className="cursor-pointer">
          <AvatarImage src="" />
          <AvatarFallback>AC</AvatarFallback>
        </Avatar>
      </ActionMenuTrigger>
      <ActionMenuContent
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
