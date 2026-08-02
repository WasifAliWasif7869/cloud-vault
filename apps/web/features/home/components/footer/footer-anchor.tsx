export default function FooterAnchor({
  href,
  children,
}: {
  href: string;
  children: string;
}) {
  return (
    <li>
      <a
        href={href}
        className="text-sm text-muted-foreground transition-colors hover:text-foreground-strong"
      >
        {children}
      </a>
    </li>
  );
}
