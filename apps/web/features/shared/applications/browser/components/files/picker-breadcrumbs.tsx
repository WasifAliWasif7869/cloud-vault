import { ChevronRight } from "lucide-react";

export default function PickerBreadcrumbs({
  crumbs,
  onNavigate,
}: {
  crumbs: { label: string; id: string }[];
  onNavigate: (id: string) => void;
}) {
  return (
    <nav
      aria-label="Folder path"
      className="flex min-h-8 items-center gap-0.5 overflow-x-auto text-sm"
    >
      {crumbs.map((crumb, index) => {
        const last = index === crumbs.length - 1;
        return (
          <span key={crumb.id || "root"} className="flex shrink-0 items-center">
            {index > 0 && (
              <ChevronRight className="size-3.5 text-muted-foreground" />
            )}
            <button
              type="button"
              disabled={last}
              onClick={() => onNavigate(crumb.id)}
              className="cursor-pointer rounded-md px-1.5 py-0.5 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground-strong disabled:cursor-default disabled:font-medium disabled:text-foreground-strong disabled:hover:bg-transparent"
            >
              {crumb.label}
            </button>
          </span>
        );
      })}
    </nav>
  );
}
