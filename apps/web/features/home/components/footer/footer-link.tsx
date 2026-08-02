import NextLink from "next/link";
import type { Route } from "next";

export default function FooterLink({
  href,
  children,
}: {
  href: Route;
  children: string;
}) {
  return (
    <li>
      <NextLink
        href={href}
        className="text-sm text-muted-foreground transition-colors hover:text-foreground-strong"
      >
        {children}
      </NextLink>
    </li>
  );
}
