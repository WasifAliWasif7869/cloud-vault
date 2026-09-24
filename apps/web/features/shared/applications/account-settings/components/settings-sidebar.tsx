"use client";

import { Button } from "@/components/ui/button";
import { TabsList, TabsTrigger } from "@/components/ui/tabs";
import SignOut from "@/features/shared/shell/top-bar/sign-out";
import { useHasPassword } from "../hooks/use-has-password";
import { SETTINGS_SECTIONS } from "../lib/settings-sections";
import SidebarProfile from "./sidebar-profile";

export default function SettingsSidebar() {
  const hasPassword = useHasPassword();
  const sections = SETTINGS_SECTIONS.filter(({ id }) =>
    id !== "security" ? true : hasPassword,
  );

  return (
    <aside className="flex w-56 shrink-0 flex-col border-r border-border">
      <SidebarProfile />
      <TabsList
        variant="line"
        className="min-h-0 w-full flex-1 items-stretch justify-start gap-0.5 overflow-y-auto border-t border-border p-2 group-data-vertical/tabs:h-auto"
      >
        {sections.map(({ id, title, icon: Icon, tone }) => (
          <TabsTrigger
            key={id}
            value={id}
            data-tone={tone}
            render={<Button variant="sidebar" size="lg" />}
            className="data-[tone=destructive]:mt-4 data-[tone=destructive]:text-destructive-text data-[tone=destructive]:not-data-active:hover:bg-destructive/10 data-[tone=destructive]:not-data-active:hover:text-destructive-text data-[tone=destructive]:data-active:border-destructive/20 data-[tone=destructive]:data-active:bg-destructive/20 data-[tone=destructive]:data-active:text-destructive-text data-[tone=destructive]:data-active:[&>svg]:text-destructive-text"
          >
            <Icon />
            <span>{title}</span>
          </TabsTrigger>
        ))}
      </TabsList>
      <div className="border-t border-border p-2">
        <SignOut />
      </div>
    </aside>
  );
}
