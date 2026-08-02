import {
  BarChart3,
  Clock,
  HardDrive,
  Share2,
  Trash2,
  type LucideIcon,
} from "lucide-react";

export interface MockupSidebarItem {
  icon: LucideIcon;
  label: string;
  active?: boolean;
}

export const MOCKUP_SIDEBAR: readonly MockupSidebarItem[] = [
  { icon: HardDrive, label: "My Files", active: true },
  { icon: Clock, label: "Recent" },
  { icon: Share2, label: "Shared" },
  { icon: Trash2, label: "Trashed" },
  { icon: BarChart3, label: "Analytics" },
];

export interface MockupDriveRow {
  name: string;
  meta: string;
  source: "drive" | "vault";
}

export const MOCKUP_DRIVE_ROWS: readonly MockupDriveRow[] = [
  { name: "Quarterly review.pdf", meta: "2.1 MB", source: "drive" },
  { name: "Launch assets", meta: "38 items", source: "vault" },
  { name: "Team offsite.jpg", meta: "4.7 MB", source: "drive" },
  { name: "teaser.mkv", meta: "418 MB", source: "vault" },
  { name: "Budget 2026.xlsx", meta: "840 KB", source: "drive" },
];
