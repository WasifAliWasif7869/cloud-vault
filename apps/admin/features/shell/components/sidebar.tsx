import NextLink from "next/link";
import Logo from "@/components/icons/logo";
import { NAV_ITEMS } from "../lib/nav";
import SidebarNavItem from "./sidebar-nav-item";

export default function Sidebar() {
  return (
    <aside className="flex w-56 shrink-0 flex-col border-r border-border bg-surface-2">
      <NextLink
        href="/"
        className="flex h-12 shrink-0 items-center gap-2.5 border-b border-border px-4"
      >
        <Logo className="size-6" aria-hidden />
        <span className="text-sm font-semibold text-foreground-strong">
          CloudVault
        </span>
        <span className="rounded-md bg-primary/20 px-1.5 text-[0.6875rem] font-semibold tracking-wider text-primary-text uppercase">
          Admin
        </span>
      </NextLink>
      <nav
        aria-label="Admin sections"
        className="flex min-h-0 grow flex-col gap-0.5 overflow-y-auto p-2"
      >
        {NAV_ITEMS.map((item) => (
          <SidebarNavItem key={item.href} item={item} />
        ))}
      </nav>
    </aside>
  );
}
