"use client";

import { useState } from "react";
import NextLink from "next/link";
import { Menu } from "lucide-react";
import { Button } from "@cloudvault/ui/components/button";
import {
  Sheet,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@cloudvault/ui/components/sheet";
import { useFeatureFlags } from "@/hooks/use-public-settings";
import { ROUTES } from "@/lib/routes";
import { getHomeNavLinks } from "../../lib/nav";

export default function HomeNavMobile() {
  const [open, setOpen] = useState(false);
  const features = useFeatureFlags();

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
          {getHomeNavLinks(features).map((link) => (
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
          {features.signups && (
            <Button
              size="xl"
              nativeButton={false}
              render={<NextLink href={ROUTES.AUTH_SIGN_UP} />}
            >
              Create your vault
            </Button>
          )}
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
