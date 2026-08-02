import { HOME_NAV_LINKS } from "../../lib/nav";

export default function HomeNavLinks() {
  return (
    <ul className="hidden items-center gap-1 md:flex">
      {HOME_NAV_LINKS.map((link) => (
        <li key={link.href}>
          <a
            href={link.href}
            className="rounded-lg px-3 py-1.5 text-sm text-foreground transition-colors hover:bg-accent hover:text-foreground-strong focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
          >
            {link.label}
          </a>
        </li>
      ))}
    </ul>
  );
}
