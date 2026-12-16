import type { AppSettings, SettingsSection } from "@cloudvault/settings";
import type { SettingsChange } from "./audit";

export type NotificationChannel = "email" | "inApp";

export interface NotificationEventDefinition {
  id: string;
  category: string;
  title: string;
  description: string;
  defaults: Record<NotificationChannel, boolean>;
  required: NotificationChannel[];
}

export interface ChatProviderInfo {
  id: AppSettings["chat"]["provider"];
  label: string;
  configured: boolean;
  defaultModel: string | null;
}

export interface AdminSettings {
  settings: AppSettings;
  version: number;
  updatedAt: string | null;
  updatedBy: { name: string; email: string } | null;
  defaults: AppSettings;
  notificationCategories: { id: string; title: string; description: string }[];
  notificationEvents: NotificationEventDefinition[];
  chatProviders: ChatProviderInfo[];
}

export interface UpdateSettingsPayload<S extends SettingsSection = SettingsSection> {
  section: S;
  value: AppSettings[S];
}

export interface UpdateSettingsApiResponse extends BaseApiResponse {
  version: number;
  changes: SettingsChange[];
}
