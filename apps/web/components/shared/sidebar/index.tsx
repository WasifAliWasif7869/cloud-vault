import { Sidebar, SidebarFooter } from "@/components/ui/sidebar";
import Header from "./header";
import SidebarContent from "./sidebar-content";

export default function AppSidebar() {
  return (
    <Sidebar>
      <Header />
      <SidebarContent />
      <SidebarFooter>Footer Here</SidebarFooter>
    </Sidebar>
  );
}
