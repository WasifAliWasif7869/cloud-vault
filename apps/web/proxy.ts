import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { SESSION_ID_COOKIE_KEY } from "./lib/constants";
import { AUTH_PATH_PREFIX, PUBLIC_PATHS, ROUTES } from "./lib/routes";

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const sid = request.cookies.get(SESSION_ID_COOKIE_KEY)?.value;
  const isPublic =
    PUBLIC_PATHS.includes(pathname) || pathname.startsWith(AUTH_PATH_PREFIX);

  if (pathname.startsWith(AUTH_PATH_PREFIX) && sid) {
    return NextResponse.redirect(new URL(ROUTES.MY_FILES, request.url));
  }
  if (!sid && !isPublic) {
    return NextResponse.redirect(new URL(ROUTES.AUTH_SIGN_IN, request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt|manifest.webmanifest|sw.js|offline-assets|.*\\.(?:svg|png|jpg|jpeg|gif|webp|avif|ico|woff|woff2|ttf)$).*)",
  ],
};
