import NextLink from "next/link";
import { Button } from "@/components/ui/button";
import { ROUTES } from "@/lib/routes";

export default function HeroActions() {
  return (
    <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
      <Button
        size="xl"
        variant="brand"
        nativeButton={false}
        render={<NextLink href={ROUTES.AUTH_SIGN_UP} />}
      >
        Create your vault
      </Button>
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
