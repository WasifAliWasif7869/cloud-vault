import type { FeatureFlags } from "@cloudvault/settings";
import { ROUTES } from "@/lib/routes";

export const getFooterAccountLinks = (features: FeatureFlags) => [
  { href: ROUTES.AUTH_SIGN_IN, label: "Sign in" },
  ...(features.signups
    ? [{ href: ROUTES.AUTH_SIGN_UP, label: "Create account" }]
    : []),
];
