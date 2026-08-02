import {
  Bell,
  CreditCard,
  Lock,
  Monitor,
  ShieldAlert,
  User,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

export type SettingsSectionId =
  "profile" | "plan" | "security" | "devices" | "notifications" | "danger-zone";

export type SettingsSection = {
  id: SettingsSectionId;
  title: string;
  icon: LucideIcon;
  tone?: "destructive";
};

export const SETTINGS_SECTIONS: SettingsSection[] = [
  {
    id: "profile",
    title: "Profile",
    icon: User,
  },
  {
    id: "plan",
    title: "Plan",
    icon: CreditCard,
  },
  {
    id: "security",
    title: "Security",
    icon: Lock,
  },
  {
    id: "devices",
    title: "Devices",
    icon: Monitor,
  },
  {
    id: "notifications",
    title: "Notifications",
    icon: Bell,
  },
  {
    id: "danger-zone",
    title: "Danger Zone",
    icon: ShieldAlert,
    tone: "destructive",
  },
];
