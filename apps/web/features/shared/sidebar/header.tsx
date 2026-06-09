import Logo from "@/components/icons/logo";
import { ROUTES } from "@/lib/routes";
import Link from "../../../components/shared/link";

export default function Header() {
  return (
    <div className="h-12 border-b">
      <Link
        href={ROUTES.DASHBOARD_OVERVIEW}
        variant="none"
        size="sm"
        className="flex gap-2 items-center px-4 py-2 group-data-[collapsible=icon]:p-1"
      >
        <Logo className="size-6 shrink-0" />
        <h1 className="h4">CloudVault</h1>
      </Link>
    </div>
  );
}
