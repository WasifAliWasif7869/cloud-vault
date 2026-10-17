import Link from "@/components/shared/link";
import { ROUTES } from "@/lib/routes";
import { HistoryIcon } from "lucide-react";
import type { Route } from "next";

export default function ViewActivityLink() {
  return (
    <Link
      href={`${ROUTES.ACTIVITY}?category=integrations` as Route}
      className="flex shrink-0 items-center gap-1 text-xs text-muted-foreground hover:text-foreground-strong [&>svg]:size-3.5"
      variant="none"
    >
      <HistoryIcon />
      Sync activity
    </Link>
  );
}
