import Logo from "@/components/icons/logo";
import { SidebarHeader } from "@/components/ui/sidebar";
import React from "react";
import Link from "../link";

export default function Header() {
  return (
    <SidebarHeader>
      <Link
        href="/dashboard"
        variant="link"
        size="sm"
        className="flex gap-2 items-center p-4"
      >
        <Logo className="size-6" />
        DataNest
      </Link>
    </SidebarHeader>
  );
}
