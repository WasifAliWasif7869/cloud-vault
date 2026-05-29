import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { SESSION_ID_COOKIE_KEY } from "./lib/constants";
import {
  AUTH_PATH_PREFIX,
  DASHBOARD_PATH_PREFIX,
  ROUTES,
} from "./lib/routes";

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const sid = request.cookies.get(SESSION_ID_COOKIE_KEY)?.value;

  if (
    (pathname === ROUTES.HOME || pathname.startsWith(AUTH_PATH_PREFIX)) &&
    sid
  ) {
    return NextResponse.redirect(
      new URL(ROUTES.DASHBOARD_OVERVIEW, request.url),
    );
  }
  if (pathname.startsWith(DASHBOARD_PATH_PREFIX) && !sid) {
    return NextResponse.redirect(new URL(ROUTES.AUTH_SIGN_IN, request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt).*)",
  ],
};
