import type { FeatureFlags, FeatureKey } from "@cloudvault/settings";

export const HOME_SECTION_ID = {
  DRIVE: "drive",
  FEATURES: "features",
  WORKSPACE: "workspace",
  PRICING: "pricing",
} as const;

export interface HomeNavLink {
  href: string;
  label: string;
  feature?: FeatureKey;
}

export const HOME_NAV_LINKS: readonly HomeNavLink[] = [
  { href: `#${HOME_SECTION_ID.DRIVE}`, label: "Drive", feature: "googleDrive" },
  { href: `#${HOME_SECTION_ID.FEATURES}`, label: "Features" },
  { href: `#${HOME_SECTION_ID.WORKSPACE}`, label: "Workspace" },
  { href: `#${HOME_SECTION_ID.PRICING}`, label: "Pricing" },
];

export const getHomeNavLinks = (features: FeatureFlags) =>
  HOME_NAV_LINKS.filter((link) => !link.feature || features[link.feature]);
