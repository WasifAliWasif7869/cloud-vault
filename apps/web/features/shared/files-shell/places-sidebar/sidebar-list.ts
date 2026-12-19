import { Clock, CloudOff, HardDrive, History, Home, Trash2 } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { ROUTES } from "@/lib/routes";
import { Route } from "next";
import type { ComponentType } from "react";
import DriveStatusIndicator from "./drive-status-indicator";

export type SidebarItem = {
  title: string;
  href: Route;
  icon: LucideIcon;
  iconClassName?: string;
  indicator?: ComponentType;
};

type SidebarGroup = {
  label: string;
  items: SidebarItem[];
};

export const SIDEBAR_GROUP: SidebarGroup[] = [
  {
    label: "Quick Access",
    items: [
      {
        title: "My Files",
        href: ROUTES.MY_FILES,
        icon: Home,
      },
      {
        title: "Recent",
        href: ROUTES.RECENT,
        icon: Clock,
      },
      {
        title: "Trashed",
        href: ROUTES.TRASHED,
        icon: Trash2,
      },
      {
        title: "Activity",
        href: ROUTES.ACTIVITY,
        icon: History,
      },
    ],
  },
  {
    label: "Locations",
    items: [
      {
        title: "Google Drive",
        href: ROUTES.GOOGLE_DRIVE,
        icon: HardDrive,
        indicator: DriveStatusIndicator,
      },
      {
        title: "Offline",
        href: ROUTES.OFFLINE,
        icon: CloudOff,
      },
    ],
  },
];
