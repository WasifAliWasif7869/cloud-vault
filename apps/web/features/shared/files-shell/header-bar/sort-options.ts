import type { SortField } from "@/features/my-files/hooks/use-files-view";
import {
  CalendarClockIcon,
  CalendarPlusIcon,
  CaseSensitiveIcon,
  HardDriveIcon,
  ShapesIcon,
  type LucideIcon,
} from "lucide-react";

export const SORT_OPTIONS: Record<
  SortField,
  { label: string; Icon: LucideIcon; asc: string; desc: string }
> = {
  name: {
    label: "Name",
    Icon: CaseSensitiveIcon,
    asc: "A to Z",
    desc: "Z to A",
  },
  size: {
    label: "Size",
    Icon: HardDriveIcon,
    asc: "Smallest first",
    desc: "Largest first",
  },
  createdAt: {
    label: "Date created",
    Icon: CalendarPlusIcon,
    asc: "Oldest first",
    desc: "Newest first",
  },
  updatedAt: {
    label: "Date modified",
    Icon: CalendarClockIcon,
    asc: "Oldest first",
    desc: "Newest first",
  },
  type: { label: "Kind", Icon: ShapesIcon, asc: "A to Z", desc: "Z to A" },
};
