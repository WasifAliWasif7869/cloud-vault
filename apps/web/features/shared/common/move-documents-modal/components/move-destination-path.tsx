import { ChevronRight, Home } from "lucide-react";
import { Fragment } from "react";

export default function MoveDestinationPath({
  rootLabel,
  trail,
  onNavigate,
}: {
  rootLabel: string;
  trail: { id: string; name: string }[];
  onNavigate: (index: number) => void;
}) {
  return (
    <nav
      aria-label="Destination"
      className="flex min-w-0 flex-wrap items-center gap-0.5 rounded-sm bg-accent px-2 py-1 ring-1 ring-border"
    >
      <button
        type="button"
        data-active={trail.length === 0 || undefined}
        className="flex items-center gap-1 rounded-md px-1 py-0.5 text-xs text-muted-foreground hover:text-foreground-strong data-active:text-foreground-strong [&>svg]:size-3"
        onClick={() => onNavigate(-1)}
      >
        <Home />
        {rootLabel}
      </button>
      {trail.map((folder, index) => (
        <Fragment key={folder.id}>
          <ChevronRight className="size-3 shrink-0 text-muted-foreground" />
          <button
            type="button"
            data-active={index === trail.length - 1 || undefined}
            className="max-w-40 truncate rounded-md px-1 py-0.5 text-xs text-muted-foreground hover:text-foreground-strong data-active:text-foreground-strong"
            onClick={() => onNavigate(index)}
          >
            {folder.name}
          </button>
        </Fragment>
      ))}
    </nav>
  );
}
