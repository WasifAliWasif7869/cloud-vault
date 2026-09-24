import GoogleDriveIcon from "@/components/icons/google-drive-icon";
import { MOCKUP_SIDEBAR } from "../../lib/mockup";

export default function WindowSidebar() {
  return (
    <div className="bg-surface-3 hidden w-36 shrink-0 flex-col gap-3 border-e p-2 sm:flex">
      <div className="flex flex-col gap-0.5">
        <span className="px-2 py-1 text-[9px] tracking-wider text-muted-foreground uppercase">
          Quick access
        </span>
        {MOCKUP_SIDEBAR.map((item) => (
          <div
            key={item.label}
            data-active={item.active || undefined}
            className="flex items-center gap-2 rounded-md px-2 py-1 text-[11px] text-foreground data-active:bg-primary/20 data-active:text-primary-text"
          >
            <item.icon className="size-3.5" />
            {item.label}
          </div>
        ))}
      </div>
      <div className="flex flex-col gap-0.5">
        <span className="px-2 py-1 text-[9px] tracking-wider text-muted-foreground uppercase">
          Locations
        </span>
        <div className="flex items-center gap-2 rounded-md px-2 py-1 text-[11px] text-foreground">
          <GoogleDriveIcon className="size-3.5" />
          Google Drive
          <span className="ms-auto size-1.5 rounded-full bg-success" />
        </div>
      </div>
    </div>
  );
}
