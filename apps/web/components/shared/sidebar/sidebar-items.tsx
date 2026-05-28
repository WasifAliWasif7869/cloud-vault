import { FolderUp, LayoutDashboard } from "lucide-react";
import { LinkProps } from "next/link";

interface SidebarItemsType {
  title: string;
  href: LinkProps<string>["href"];
  icon: React.ReactNode;
  activeLink?: string;
  groupName?: string;
}

export const sidebarItems: SidebarItemsType[] = [
  {
    title: "Dashboard",
    href: "/dashboard/overview",
    activeLink: "/dashboard/overview",
    icon: <LayoutDashboard />,
  },
  {
    title: "My Uploads",
    href: "/dashboard/my-uploads",
    activeLink: "/dashboard/my-uploads",
    icon: <FolderUp />,
  },
];
