import FolderIcon from "@/components/icons/folder-icon";
import Link from "@/components/shared/link";
import { ChevronRight } from "lucide-react";
import type { Route } from "next";
import { Fragment } from "react";
import type { ActivityItem } from "../hooks/use-get-activity";
import { getLocationRoot, isDocumentTarget } from "../lib/activity";

const CRUMB_CLASS =
  "truncate rounded-sm px-1 py-0.5 text-xs text-muted-foreground hover:bg-muted hover:text-foreground-strong hover:no-underline";

export default function ActivityLocation({
  activity,
  path = activity.location,
  label,
}: {
  activity: ActivityItem;
  path?: ActivityItem["location"];
  label?: string;
}) {
  if (!isDocumentTarget(activity)) return null;
  const root = getLocationRoot(activity);

  return (
    <nav
      aria-label={label ? `${label} location` : "Location"}
      className="flex min-w-0 flex-wrap items-center gap-0.5"
    >
      {label && (
        <span className="w-9 shrink-0 text-xs text-muted-foreground">
          {label}
        </span>
      )}
      <FolderIcon className="mr-0.5 size-3.5 shrink-0" />
      <Link variant="none" href={root.href} className={CRUMB_CLASS}>
        {root.label}
      </Link>
      {path.map((folder) => (
        <Fragment key={folder.id}>
          <ChevronRight className="size-3 shrink-0 text-muted-foreground" />
          <Link
            variant="none"
            href={`${root.href}/${folder.id}` as Route}
            className={CRUMB_CLASS}
          >
            {folder.name}
          </Link>
        </Fragment>
      ))}
    </nav>
  );
}
