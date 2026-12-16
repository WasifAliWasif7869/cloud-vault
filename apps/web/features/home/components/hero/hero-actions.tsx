import NextLink from "next/link";
import { Button } from "@cloudvault/ui/components/button";
import { getPublicSettings } from "@/lib/public-settings";
import { ROUTES } from "@/lib/routes";

export default async function HeroActions() {
  const { features } = await getPublicSettings();

  return (
    <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
      {features.signups && (
        <Button
          size="xl"
          variant="brand"
          nativeButton={false}
          render={<NextLink href={ROUTES.AUTH_SIGN_UP} />}
        >
          Create your vault
        </Button>
      )}
      <Button
        size="xl"
        variant="outline"
        nativeButton={false}
        render={<NextLink href={ROUTES.AUTH_SIGN_IN} />}
      >
        Sign in
      </Button>
    </div>
  );
}
