import { Separator } from "@/components/ui/separator";
import Header from "./header";
import SidebarItem from "./sidebar-item";
import StorageUsage from "./storage-usage";
import { SIDEBAR_GROUP } from "./sidebar-list";

export default function AppSidebar() {
  return (
    <div className="glass flex flex-col gap-2 border-r-2 min-w-50">
      <Header />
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
