import Logo from "@/components/icons/logo";
import Link from "@/components/shared/link";
import { ROUTES } from "@/lib/routes";
import { cn } from "@/lib/utils";

export default function AuthBrandMark({ className }: { className?: string }) {
  return (
    <Link
      href={ROUTES.HOME}
      variant="none"
      className={cn(
        "flex w-fit items-center gap-3 rounded-lg transition-opacity hover:opacity-80 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none",
        className,
      )}
    >
      <Logo className="size-9 shrink-0" />
      <span className="text-xl tracking-tight text-foreground-strong">
        CloudVault
      </span>
    </Link>
  );
}
