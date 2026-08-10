import { PLANS } from "@/lib/plans";
import { formatBytes } from "@/lib/format";

export const PANEL_STATS = [
  {
    value: formatBytes(PLANS.FREE.totalStorageBytes, 0),
    label: "Free to start",
  },
  {
    value: formatBytes(PLANS.PRO.totalStorageBytes, 0),
    label: `Pro at $${PLANS.PRO.price}/mo`,
  },
  {
    value: "2 sources",
    label: "Drive + uploads",
  },
] as const;
