import { PLANS } from "@/lib/plans";
import { formatBytes } from "@/lib/format";

export const HERO_STATS = [
  {
    value: formatBytes(PLANS.FREE.totalStorageBytes, 0),
    label: "Free on sign-up, forever",
  },
  {
    value: "2 sources",
    label: "Your vault and your Drive, one list",
  },
  {
    value: "Resumable",
    label: "Uploads pick up where they stopped",
  },
  {
    value: "Instant",
    label: "Previews for image, video and audio",
  },
] as const;
