import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { SESSION_ID_COOKIE_KEY } from "./lib/constants";

const SIGN_IN_PATH = "/auth/sign-in";
const DASHBOARD_PATH = "/dashboard";

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const sid = request.cookies.get(SESSION_ID_COOKIE_KEY)?.value;

  if ((pathname === "/" || pathname.startsWith("/auth")) && sid) {
    return NextResponse.redirect(new URL(DASHBOARD_PATH, request.url));
  }
  if (pathname.startsWith("/dashboard") && !sid) {
    return NextResponse.redirect(new URL(SIGN_IN_PATH, request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt).*)",
  ],
};
