import type { Route } from "next";
import {
  ActivityIcon,
  FileWarningIcon,
  LayoutDashboardIcon,
  type LucideIcon,
  MegaphoneIcon,
  ScrollTextIcon,
  SlidersHorizontalIcon,
  TagIcon,
  UsersIcon,
} from "lucide-react";

export interface NavItem {
  title: string;
  href: Route;
  icon: LucideIcon;
}

export const NAV_ITEMS: NavItem[] = [
  { title: "Overview", href: "/", icon: LayoutDashboardIcon },
  { title: "Users", href: "/users", icon: UsersIcon },
  { title: "Plans", href: "/plans", icon: TagIcon },
  { title: "Settings", href: "/settings", icon: SlidersHorizontalIcon },
  { title: "Queues", href: "/queues", icon: ActivityIcon },
  { title: "Files", href: "/files", icon: FileWarningIcon },
  { title: "Broadcasts", href: "/broadcasts", icon: MegaphoneIcon },
  { title: "Audit log", href: "/audit-log", icon: ScrollTextIcon },
];

export const isNavItemActive = (pathname: string, href: string) =>
  href === "/"
    ? pathname === "/"
    : pathname === href || pathname.startsWith(`${href}/`);
