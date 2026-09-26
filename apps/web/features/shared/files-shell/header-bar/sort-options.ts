import type { SortField } from "@/features/my-files/hooks/use-files-view";
import {
  CalendarClockIcon,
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
  updatedAt: {
    label: "Date modified",
    Icon: CalendarClockIcon,
    asc: "Oldest first",
    desc: "Newest first",
  },
  type: { label: "Type", Icon: ShapesIcon, asc: "A to Z", desc: "Z to A" },
};
