import {
  BarChart2,
  Clock,
  Files,
  HardDrive,
  Home,
  Share2,
  Trash2,
} from "lucide-react";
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
        title: "Shared",
        href: ROUTES.SHARED,
        icon: Share2,
      },
      {
        title: "Recycle Bin",
        href: ROUTES.RECYCLE_BIN,
        icon: Trash2,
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
        indicator: DriveStatusIndicator
      },
    ],
  },
  {
    label: "Tools",
    items: [
      {
        title: "Analytics",
        href: ROUTES.ANALYTICS,
        icon: BarChart2,
      },
    ],
  },
];
