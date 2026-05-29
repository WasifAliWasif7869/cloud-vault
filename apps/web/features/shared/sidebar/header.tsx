import Logo from "@/components/icons/logo";
import { SidebarHeader } from "@/components/ui/sidebar";
import { ROUTES } from "@/lib/routes";
import Link from "../../../components/shared/link";

export default function Header() {
  return (
    <SidebarHeader className="border-b h-15">
      <Link
        href={ROUTES.DASHBOARD_OVERVIEW}
        variant="link"
        size="sm"
        className="flex gap-2 items-center px-4 py-2 group-data-[collapsible=icon]:p-1"
      >
        <Logo className="size-6 shrink-0" />
        <span className="group-data-[collapsible=icon]:hidden">DataNest</span>
      </Link>
    </SidebarHeader>
  );
}
