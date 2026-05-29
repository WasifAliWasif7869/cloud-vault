import { Sidebar } from "@/components/ui/sidebar";
import Header from "./header";
import SidebarContent from "./sidebar-content";
import SidebarFooter from "./sidebar-footer";

export default function AppSidebar() {
  return (
    <Sidebar collapsible="icon">
      <Header />
      <SidebarContent />
      <SidebarFooter />
    </Sidebar>
  );
}
