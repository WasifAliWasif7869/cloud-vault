import { ROUTES, type AppRoute } from "@/lib/routes";
import {
  FolderUp,
  LayoutDashboard,
  Plug,
  SettingsIcon,
} from "lucide-react";

interface SidebarItemsType {
  title: string;
  href: AppRoute;
  icon: React.ReactNode;
  activeLink?: AppRoute;
  groupName?: "Account" | "Workspace";
}

export const sidebarItems: SidebarItemsType[] = [
  {
    title: "Dashboard",
    href: ROUTES.DASHBOARD_OVERVIEW,
    activeLink: ROUTES.DASHBOARD_OVERVIEW,
    icon: <LayoutDashboard />,
  },
  {
    title: "My Uploads",
    href: ROUTES.DASHBOARD_MY_UPLOADS,
    activeLink: ROUTES.DASHBOARD_MY_UPLOADS,
    icon: <FolderUp />,
  },
  {
    title: "Integrations",
    href: ROUTES.DASHBOARD_WORKSPACE_INTEGRATIONS,
    activeLink: ROUTES.DASHBOARD_WORKSPACE_INTEGRATIONS,
    icon: <Plug />,
    groupName: "Workspace",
  },
  {
    title: "Settings",
    href: ROUTES.DASHBOARD_SETTINGS,
    activeLink: ROUTES.DASHBOARD_SETTINGS,
    icon: <SettingsIcon />,
    groupName: "Account",
  },
];
