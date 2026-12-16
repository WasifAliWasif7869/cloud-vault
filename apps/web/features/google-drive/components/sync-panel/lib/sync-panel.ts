import type { badgeVariants } from "@cloudvault/ui/components/badge";
import type { VariantProps } from "class-variance-authority";
import type { ConnectorStats } from "../../../lib/connectors";

const plural = (count: number, word: string) =>
  `${count} ${word}${count === 1 ? "" : "s"}`;

export const SYNC_COUNT_BADGES: {
  key: keyof ConnectorStats["sync"];
  label: (count: number) => string;
  badge: VariantProps<typeof badgeVariants>["variant"];
}[] = [
  {
    key: "syncing",
    label: (count) => `${plural(count, "file")} downloading`,
    badge: "info",
  },
  {
    key: "processing",
    label: (count) => `${plural(count, "file")} processing`,
    badge: "info",
  },
  {
    key: "failed",
    label: (count) => `${plural(count, "file")} failed`,
    badge: "destructive",
  },
  {
    key: "unsupported",
    label: (count) => `${plural(count, "file")} can't sync`,
    badge: "warning",
  },
];
