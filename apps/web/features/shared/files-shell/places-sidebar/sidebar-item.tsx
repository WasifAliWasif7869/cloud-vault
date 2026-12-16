"use client";

import { cn } from "@/lib/utils";
import { Button } from "@cloudvault/ui/components/button";
import NextLink from "next/link";
import { usePathname } from "next/navigation";
import type { SidebarItem as SidebarItemType } from "./sidebar-list";

export default function SidebarItem({
  title,
  href,
  icon: Icon,
  iconClassName,
  indicator: Indicator,
}: SidebarItemType) {
  const pathname = usePathname();
  const isActive = pathname === href || pathname.startsWith(href + "/");

  return (
    <Button
      variant="sidebar"
      size="default"
      data-active={isActive || undefined}
      nativeButton={false}
      render={<NextLink href={href} />}
    >
      <Icon className={cn(iconClassName)} />
      <span>{title}</span>
      {Indicator && (
        <span className="ml-auto">
          <Indicator />
        </span>
      )}
    </Button>
  );
}
