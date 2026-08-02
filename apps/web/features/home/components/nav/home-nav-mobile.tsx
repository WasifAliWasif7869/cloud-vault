"use client";

import { useState } from "react";
import NextLink from "next/link";
import { Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { ROUTES } from "@/lib/routes";
import { HOME_NAV_LINKS } from "../../lib/nav";

export default function HomeNavMobile() {
  const [open, setOpen] = useState(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        render={<Button variant="ghost" size="icon-lg" className="md:hidden" />}
      >
        <Menu />
        <span className="sr-only">Open menu</span>
      </SheetTrigger>
      <SheetContent side="right" className="w-72">
        <SheetHeader>
          <SheetTitle>CloudVault</SheetTitle>
        </SheetHeader>
        <nav className="flex flex-col gap-1 px-4">
          {HOME_NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              className="rounded-lg px-3 py-2 text-foreground transition-colors hover:bg-accent hover:text-foreground-strong"
            >
              {link.label}
            </a>
          ))}
        </nav>
        <SheetFooter>
          <Button
            size="xl"
            nativeButton={false}
            render={<NextLink href={ROUTES.AUTH_SIGN_UP} />}
          >
            Create your vault
          </Button>
          <Button
            variant="outline"
            size="xl"
            nativeButton={false}
            render={<NextLink href={ROUTES.AUTH_SIGN_IN} />}
          >
            Sign in
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
