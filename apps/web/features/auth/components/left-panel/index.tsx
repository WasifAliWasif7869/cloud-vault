import { getPublicSettings } from "@/lib/public-settings";
import { getPanelStats } from "../../lib/panel-stats";
import AuthBrandMark from "../auth-brand-mark";
import PanelStat from "./panel-stat";

export default async function AuthLeftPanel() {
  const stats = getPanelStats(await getPublicSettings());

  return (
    <aside className="relative hidden w-5/12 max-w-2xl shrink-0 flex-col justify-between overflow-hidden bg-auth-gradient p-10 lg:flex xl:w-1/2 xl:p-14">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 w-px bg-linear-to-b from-transparent via-border to-transparent"
      />

      <AuthBrandMark />

      <div className="flex max-w-md flex-col gap-6 motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-3 motion-safe:delay-150 motion-safe:duration-700 motion-safe:fill-mode-both">
        <h2 className="text-4xl/tight text-balance">
          Bring your uploads and Google Drive into one calm workspace.
        </h2>
        <p className="text-base/relaxed text-pretty text-muted-foreground">
          A unified home for everything you keep — fast search, real previews,
          no clutter.
        </p>
        <dl className="mt-2 grid grid-cols-3 gap-6 border-t border-border pt-6">
          {stats.map((stat) => (
            <PanelStat key={stat.label} label={stat.label}>
              {stat.value}
            </PanelStat>
          ))}
        </dl>
      </div>

      <p className="text-xs text-muted-foreground">
        © {new Date().getFullYear()} CloudVault
      </p>
    </aside>
  );
}
