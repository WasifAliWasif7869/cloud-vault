"use client";

import { usePathname } from "next/navigation";
import { isNavItemActive, NAV_ITEMS } from "../lib/nav";

export default function SectionTitle() {
  const pathname = usePathname();
  const active = NAV_ITEMS.find((item) => isNavItemActive(pathname, item.href));

  return (
    <span className="truncate text-sm font-medium text-muted-foreground">
      {active?.title ?? "Admin"}
    </span>
  );
}
