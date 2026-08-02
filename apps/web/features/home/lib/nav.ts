export const HOME_SECTION_ID = {
  DRIVE: "drive",
  FEATURES: "features",
  WORKSPACE: "workspace",
  PRICING: "pricing",
} as const;

export const HOME_NAV_LINKS = [
  { href: `#${HOME_SECTION_ID.DRIVE}`, label: "Drive" },
  { href: `#${HOME_SECTION_ID.FEATURES}`, label: "Features" },
  { href: `#${HOME_SECTION_ID.WORKSPACE}`, label: "Workspace" },
  { href: `#${HOME_SECTION_ID.PRICING}`, label: "Pricing" },
] as const;
