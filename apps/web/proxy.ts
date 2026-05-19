import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { SESSION_ID_COOKIE_KEY } from "./lib/constants";

// This function can be marked `async` if using `await` inside
export function proxy(request: NextRequest) {
  const cookie = request.cookies.get(SESSION_ID_COOKIE_KEY)?.value;
  console.log(cookie);
  if (cookie) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
    console.log(cookie);
  }
  return NextResponse.next();
}

// Alternatively, you can use a default export:
// export default function proxy(request: NextRequest) { ... }

export const config = {
  matcher: ["/"],
};
