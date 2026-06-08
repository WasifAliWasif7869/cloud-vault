import type { Route } from "next";

export const ROUTES = {
  HOME: "/",
  AUTH_SIGN_IN: "/auth/sign-in",
  AUTH_SIGN_UP: "/auth/sign-up",
  DASHBOARD_OVERVIEW: "/dashboard/overview",
  DASHBOARD_MY_Files: "/dashboard/my-files",
  DASHBOARD_SETTINGS: "/dashboard/account/settings",
  DASHBOARD_SETTINGS_PROFILE: "/dashboard/account/settings?section=profile",
  DASHBOARD_SETTINGS_BILLING:
    "/dashboard/account/settings?section=plan-billing",
  DASHBOARD_WORKSPACE_INTEGRATIONS: "/dashboard/workspace/integrations",
} as const satisfies Record<string, Route>;

export const DASHBOARD_PATH_PREFIX = "/dashboard";
export const AUTH_PATH_PREFIX = "/auth";

export type AppRoute = (typeof ROUTES)[keyof typeof ROUTES];
