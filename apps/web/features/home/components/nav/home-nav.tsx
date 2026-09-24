import HomeNavActions from "./home-nav-actions";
import HomeNavBrand from "./home-nav-brand";
import HomeNavLinks from "./home-nav-links";

export default function HomeNav() {
  return (
    <header className="shell-blur sticky top-0 z-40 h-14 border-b">
      <nav className="mx-auto flex h-full max-w-6xl items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
        <HomeNavBrand />
        <HomeNavLinks />
        <HomeNavActions />
      </nav>
    </header>
  );
}
