import type { FeatureFlags, FeatureKey } from "@cloudvault/settings";
import {
  BarChart3,
  BotMessageSquare,
  FolderPlus,
  Globe,
  PencilLine,
  Play,
  Sparkles,
  Trash2,
  UploadCloud,
} from "lucide-react";
import type { IconChipProps } from "@/components/shared/icon-chip";

export interface FileFeature {
  icon: typeof UploadCloud;
  tone: NonNullable<IconChipProps["tone"]>;
  title: string;
  body: string;
  feature?: FeatureKey;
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
    body: "Deleted items wait in Trash for a while before they're gone for good — how long depends on your plan. Restore anything with one click.",
  },
  {
    icon: Play,
    tone: "warning",
    title: "Real previews",
    body: "Photos, video, audio, PDFs, Word documents, spreadsheets and Markdown open in a proper viewer inside the app.",
  },
  {
    icon: BarChart3,
    tone: "success",
    title: "Know what fills your vault",
    body: "Analytics show how your storage grows, which file types take the most room and how much space duplicates saved.",
  },
  {
    icon: Sparkles,
    tone: "info",
    title: "Smart Search",
    body: 'Search by meaning. Describe "a dog on the beach" or "the invoice from March" and find documents, words spoken in audio and video, and what\'s in your photos.',
    feature: "smartSearch",
  },
  {
    icon: BotMessageSquare,
    tone: "brand",
    title: "Chat with AI",
    body: "Ask questions about your documents, code, PDFs, audio or video. The assistant can also find files and open apps for you.",
    feature: "aiChat",
  },
  {
    icon: Globe,
    tone: "neutral",
    title: "Secure cloud browser",
    body: "Browse the web in an isolated browser that runs in the cloud, and save downloads straight into your vault.",
    feature: "browser",
  },
];

export const getFileFeatures = (features: FeatureFlags) =>
  FILE_FEATURES.filter((item) => !item.feature || features[item.feature]);
