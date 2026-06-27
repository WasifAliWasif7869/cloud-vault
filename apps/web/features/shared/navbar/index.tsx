import BreadCrumbTrail from "./bread-crumb-trail";
import GlobalNavbarSearch from "./global-navbar-search";
import NavigationButtons from "./navigation-buttons";

export default function Navbar() {
  return (
    <div className="glass h-12 border-b-2 p-2.5 flex gap-2">
      <NavigationButtons />
      <BreadCrumbTrail />
      <GlobalNavbarSearch />
    </div>
  );
}
