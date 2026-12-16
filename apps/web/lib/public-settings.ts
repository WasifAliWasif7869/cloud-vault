import {
  DEFAULT_SETTINGS,
  toPublicSettings,
  type PublicSettings,
} from "@cloudvault/settings";
import type { GetPublicSettingsApiResponse } from "@/hooks/use-public-settings";
import { API_BASE_URL } from "./constants";

export const PUBLIC_SETTINGS_REVALIDATE_SECONDS = 30;

export async function getPublicSettings(): Promise<PublicSettings> {
  try {
    const response = await fetch(`${API_BASE_URL}/settings/public`, {
      next: { revalidate: PUBLIC_SETTINGS_REVALIDATE_SECONDS },
    });
    if (!response.ok) return toPublicSettings(DEFAULT_SETTINGS, 0);
    const body = (await response.json()) as GetPublicSettingsApiResponse;
    return body.settings;
  } catch {
    return toPublicSettings(DEFAULT_SETTINGS, 0);
  }
}
