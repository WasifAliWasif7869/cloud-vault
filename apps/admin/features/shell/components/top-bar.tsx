import AdminIdentity from "./admin-identity";
import BackToAppLink from "./back-to-app-link";
import LockButton from "./lock-button";
import SectionTitle from "./section-title";

export default function TopBar() {
  return (
    <header className="flex h-12 shrink-0 items-center justify-between gap-4 border-b border-border bg-surface-2 px-4">
      <SectionTitle />
      <div className="flex items-center gap-1">
        <BackToAppLink />
        <LockButton />
        <div className="mx-2 h-5 w-px bg-border" aria-hidden />
        <AdminIdentity />
      </div>
    </header>
  );
}
