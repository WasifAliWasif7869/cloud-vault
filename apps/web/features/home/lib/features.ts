import {
  FolderPlus,
  PencilLine,
  Play,
  Share2,
  Trash2,
  UploadCloud,
} from "lucide-react";
import type { IconChipProps } from "@/components/shared/icon-chip";

export interface FileFeature {
  icon: typeof UploadCloud;
  tone: NonNullable<IconChipProps["tone"]>;
  title: string;
  body: string;
}

export const FILE_FEATURES: readonly FileFeature[] = [
  {
    icon: UploadCloud,
    tone: "brand",
    title: "Resumable uploads",
    body: "Large files go up in chunks. Close the tab, lose Wi-Fi, come back tomorrow — CloudVault continues from where it stopped.",
  },
  {
    icon: FolderPlus,
    tone: "amber",
    title: "Folders that nest",
    body: "Build the structure you actually think in. Move whole folders in one go.",
  },
  {
    icon: PencilLine,
    tone: "info",
    title: "Rename in place",
    body: "Type, press Enter, done. No dialog, no reload, no lost scroll position.",
  },
  {
    icon: Trash2,
    tone: "destructive",
    title: "A trash that forgives",
    body: "Deleted items wait in Trash until you empty it. Restore anything with one click.",
  },
  {
    icon: Share2,
    tone: "success",
    title: "Share a link",
    body: "Send a single file or an entire folder. Revoke the link whenever you want.",
  },
  {
    icon: Play,
    tone: "warning",
    title: "Real previews",
    body: "Images, video and audio open in a proper viewer inside the app. No downloads just to check one photo.",
  },
];
