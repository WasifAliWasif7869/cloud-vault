import { getPublicSettings } from "@/lib/public-settings";
import { getFooterAccountLinks } from "../../lib/footer";
import { getHomeNavLinks } from "../../lib/nav";
import FooterAnchor from "./footer-anchor";
import FooterBrand from "./footer-brand";
import FooterLink from "./footer-link";
import FooterNavGroup from "./footer-nav-group";

export default async function HomeFooter() {
  const { features } = await getPublicSettings();

  return (
    <footer className="border-t border-border px-4 py-14 sm:px-6 lg:px-8">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-12">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-2">
            <FooterBrand />
          </div>

          <FooterNavGroup title="Product">
            {getHomeNavLinks(features).map((link) => (
              <FooterAnchor key={link.href} href={link.href}>
                {link.label}
              </FooterAnchor>
            ))}
          </FooterNavGroup>

          <FooterNavGroup title="Account">
            {getFooterAccountLinks(features).map((link) => (
              <FooterLink key={link.href} href={link.href}>
                {link.label}
              </FooterLink>
            ))}
          </FooterNavGroup>
        </div>

        <p className="border-t border-border pt-8 text-xs text-muted-foreground">
          © {new Date().getFullYear()} CloudVault
        </p>
      </div>
    </footer>
  );
}
