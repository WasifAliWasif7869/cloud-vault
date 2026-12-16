"use client";

import { Button } from "@cloudvault/ui/components/button";
import NextLink from "next/link";
import { usePathname } from "next/navigation";
import { isNavItemActive, type NavItem } from "../lib/nav";

export default function SidebarNavItem({ item }: { item: NavItem }) {
  const pathname = usePathname();
  const isActive = isNavItemActive(pathname, item.href);
  const Icon = item.icon;

  return (
    <Button
      variant="sidebar"
      size="lg"
      data-active={isActive || undefined}
      aria-current={isActive ? "page" : undefined}
      nativeButton={false}
      render={<NextLink href={item.href} />}
    >
      <Icon />
      <span>{item.title}</span>
    </Button>
  );
}
