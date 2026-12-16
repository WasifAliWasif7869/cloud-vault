import { Separator } from "@cloudvault/ui/components/separator";
import SidebarItem from "./sidebar-item";
import StorageUsage from "./storage-usage";
import { SIDEBAR_GROUP } from "./sidebar-list";

export default function PlacesSidebar() {
  return (
    <div data-tour="places" className="bg-surface-3 flex flex-col gap-2 border-r min-w-50">
      <nav className="px-2 flex flex-col pt-2">
        {SIDEBAR_GROUP.map((group, index) => (
          <div key={group.label}>
            {index > 0 && <Separator className="my-3" />}
            <div className="flex flex-col gap-0.5">
              <p className="px-2 mb-1 text-xs font-semibold tracking-widest uppercase text-muted-foreground">
                {group.label}
              </p>
              {group.items.map((item) => (
                <SidebarItem key={item.href} {...item} />
              ))}
            </div>
          </div>
        ))}
      </nav>
      <StorageUsage />
    </div>
  );
}
