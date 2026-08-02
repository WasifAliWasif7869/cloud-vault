import Logo from "@/components/icons/logo";
import Link from "@/components/shared/link";
import { ROUTES } from "@/lib/routes";

export default function HomeNavBrand() {
  return (
    <Link
      href={ROUTES.HOME}
      variant="none"
      className="flex shrink-0 items-center gap-2.5 rounded-lg transition-opacity hover:opacity-80 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
    >
      <Logo className="size-7 shrink-0" />
      <span className="text-base tracking-tight text-foreground-strong">
        CloudVault
      </span>
    </Link>
  );
}
