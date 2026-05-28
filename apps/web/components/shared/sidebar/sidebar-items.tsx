import { LayoutDashboard } from "lucide-react";
import { LinkProps } from "next/link";

interface SidebarItemsType {
  label: string;
  href: LinkProps<string>["href"];
  icon: React.ReactNode;
  activeLink?: string;
  groupName?: string;
}

export const sidebarItems: SidebarItemsType[] = [
    {
    label: "Dashboard",
    href: "/dashboard/overview",
    activeLink: "/dashboard/overview",
    icon: <LayoutDashboard/>,
  },
  {
    label: "My Uploads",
    href: "/dashboard/my-uploads",
    activeLink: "/dashboard/my-uploads",
    icon: <LayoutDashboard />,
  }
];
