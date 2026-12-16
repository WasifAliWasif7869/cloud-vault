import NextLink from "next/link";
import { Button } from "@cloudvault/ui/components/button";
import { getPublicSettings } from "@/lib/public-settings";
import { ROUTES } from "@/lib/routes";
import HomeNavMobile from "./home-nav-mobile";

export default async function HomeNavActions() {
  const { features } = await getPublicSettings();

  return (
    <div className="flex shrink-0 items-center gap-2">
      <Button
        variant="ghost"
        size="lg"
        nativeButton={false}
        render={<NextLink href={ROUTES.AUTH_SIGN_IN} />}
        className="hidden sm:inline-flex"
      >
        Sign in
      </Button>
      {features.signups && (
        <Button
          size="lg"
          nativeButton={false}
          render={<NextLink href={ROUTES.AUTH_SIGN_UP} />}
          className="hidden sm:inline-flex"
        >
          Get started
        </Button>
      )}
      <HomeNavMobile />
    </div>
  );
}
