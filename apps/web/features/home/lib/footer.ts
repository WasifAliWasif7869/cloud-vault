import { ROUTES } from "@/lib/routes";
import { HOME_NAV_LINKS } from "./nav";

export const FOOTER_PRODUCT_LINKS = HOME_NAV_LINKS;

export const FOOTER_ACCOUNT_LINKS = [
  { href: ROUTES.AUTH_SIGN_IN, label: "Sign in" },
  { href: ROUTES.AUTH_SIGN_UP, label: "Create account" },
] as const;
