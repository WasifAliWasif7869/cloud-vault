import { SESSION_ID_COOKIE_KEY } from "@/lib/constants";
import { cookies, headers } from "next/headers";
import { cache } from "react";
import type { GetProfileApiResponse } from "@/hooks/use-get-profile";

export const getProfile = cache(async (): Promise<GetProfileApiResponse> => {
  const cookieStore = await cookies();
  const headerStore = await headers();
  const sid = cookieStore.get(SESSION_ID_COOKIE_KEY)?.value;
  const userAgent = headerStore.get("user-agent") ?? "";

  const response = await fetch(
    `${process.env.NEXT_PUBLIC_BASE_BACKEND_URL}/profile/info`,
    {
      headers: {
        Cookie: `${SESSION_ID_COOKIE_KEY}=${sid ?? ""}`,
        "User-Agent": userAgent,
      },
      cache: "no-store",
    },
  );
  return response.json();
});
