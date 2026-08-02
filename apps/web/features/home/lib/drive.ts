import { FolderTree, Link2, ShieldCheck, SquarePen } from "lucide-react";
import type { IconChipProps } from "@/components/shared/icon-chip";

export interface DrivePoint {
  icon: typeof Link2;
  tone: NonNullable<IconChipProps["tone"]>;
  title: string;
  body: string;
}

export const DRIVE_POINTS: readonly DrivePoint[] = [
  {
    icon: Link2,
    tone: "brand",
    title: "Connect in one click",
    body: "Sign in with Google and grant access. Nothing is copied or moved until you ask for it.",
  },
  {
    icon: FolderTree,
    tone: "info",
    title: "Browse side by side",
    body: "Drive folders appear in the same grid as your own files, with the same context menu and the same keyboard shortcuts.",
  },
  {
    icon: SquarePen,
    tone: "success",
    title: "Full control, in place",
    body: "Create, rename, move and delete Drive items straight from CloudVault. Changes land in Drive immediately.",
  },
  {
    icon: ShieldCheck,
    tone: "neutral",
    title: "Disconnect any time",
    body: "Revoke access whenever you want. Your Drive stays exactly as you left it.",
  },
];
