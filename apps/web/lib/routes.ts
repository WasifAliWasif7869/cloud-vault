import type { Route } from "next";

export const ROUTES = {
  HOME: "/",
  AUTH_SIGN_IN: "/auth/sign-in",
  AUTH_SIGN_UP: "/auth/sign-up",
  MY_FILES: "/my-files",
  RECENT: "/recent",
  SHARED: "/shared",
  RECYCLE_BIN: "/recycle-bin",
  GOOGLE_DRIVE: "/google-drive",
  ANALYTICS: "/analytics",
} as const satisfies Record<string, Route>;

export const AUTH_PATH_PREFIX = "/auth";
export const PUBLIC_PATHS: string[] = [ROUTES.HOME];

export type AppRoute = (typeof ROUTES)[keyof typeof ROUTES];
