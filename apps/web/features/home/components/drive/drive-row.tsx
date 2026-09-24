import GoogleDriveIcon from "@/components/icons/google-drive-icon";
import Logo from "@/components/icons/logo";
import type { MockupDriveRow } from "../../lib/mockup";

export default function DriveRow({ row }: { row: MockupDriveRow }) {
  const isDrive = row.source === "drive";

  return (
    <div className="flex items-center gap-3 rounded-lg px-3 py-2.5 transition-colors hover:bg-accent">
      {isDrive ? (
        <GoogleDriveIcon className="size-4 shrink-0" />
      ) : (
        <Logo className="size-4 shrink-0" />
      )}
      <span className="min-w-0 flex-1 truncate text-sm text-foreground-strong">
        {row.name}
      </span>
      <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
        {row.meta}
      </span>
      <span
        data-drive={isDrive || undefined}
        className="shrink-0 rounded-4xl bg-muted px-2 py-0.5 text-[10px] text-muted-foreground data-drive:bg-info-muted data-drive:text-info-text"
      >
        {isDrive ? "Drive" : "CloudVault"}
      </span>
    </div>
  );
}
