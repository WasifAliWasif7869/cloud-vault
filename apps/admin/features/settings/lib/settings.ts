import type { AppSettings, FeatureKey } from "@cloudvault/settings";
import type { SelectOption } from "@/components/shared/select-menu";

export type EditableSection = Exclude<
  keyof AppSettings,
  "plans" | "notificationDefaults"
>;

export const FEATURE_META: Record<
  FeatureKey,
  { label: string; description: string }
> = {
  signups: {
    label: "New sign-ups",
    description: "Let new people create accounts. Turn off to close registration.",
  },
  googleSignIn: {
    label: "Sign in with Google",
    description: "Show the Google button on the sign-in and sign-up pages.",
  },
  googleDrive: {
    label: "Google Drive",
    description: "Connect Drive accounts and keep them in sync.",
  },
  smartSearch: {
    label: "Smart Search",
    description: "Search inside documents, speech and photos.",
  },
  aiChat: {
    label: "AI chat",
    description: "Chat with an assistant about your files.",
  },
  imageGeneration: {
    label: "AI image generation",
    description: "Create images from AI chat. Needs AI chat to be on.",
  },
  dictation: {
    label: "Voice dictation",
    description: "Speak instead of typing in chat and notes.",
  },
  browser: {
    label: "Cloud browser",
    description: "A secure browser that saves downloads to the vault.",
  },
};

export const FEATURE_KEYS = Object.keys(FEATURE_META) as FeatureKey[];

export const ANNOUNCEMENT_TONE_OPTIONS: SelectOption<
  AppSettings["announcement"]["tone"]
>[] = [
  { value: "info", label: "Info" },
  { value: "success", label: "Success" },
  { value: "warning", label: "Warning" },
];
