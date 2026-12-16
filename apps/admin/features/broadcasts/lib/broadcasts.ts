import type { SelectOption } from "@/components/shared/select-menu";

export const BROADCAST_AUDIENCES = ["all", "free", "pro", "premium"] as const;
export type BroadcastAudience = (typeof BROADCAST_AUDIENCES)[number];

export const AUDIENCE_LABEL: Record<BroadcastAudience, string> = {
  all: "Everyone",
  free: "Free plan users",
  pro: "Pro plan users",
  premium: "Premium plan users",
};

export const AUDIENCE_OPTIONS: SelectOption<BroadcastAudience>[] =
  BROADCAST_AUDIENCES.map((value) => ({ value, label: AUDIENCE_LABEL[value] }));

export const TONE_OPTIONS: SelectOption<"info" | "success" | "warning">[] = [
  { value: "info", label: "Info" },
  { value: "success", label: "Success" },
  { value: "warning", label: "Warning" },
];

export const DEFAULT_BROADCAST = {
  title: "",
  message: "",
  tone: "info",
  audience: "all",
} as const;

export interface BroadcastDetails {
  title: string;
  message: string;
  tone: "info" | "success" | "warning";
  audience: BroadcastAudience;
  recipients: number;
}

export const HISTORY_PAGE_SIZE = 10;
