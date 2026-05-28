import {
  SidebarContent as Content,
  SidebarGroup,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { sidebarItems } from "./sidebar-items";

export default function SidebarContent() {
  return (
    <Content>
      <SidebarGroup>
        <SidebarMenu>
          {sidebarItems.map((item) => {
            return (
              <SidebarMenuItem key={item.activeLink}>
                <SidebarMenuButton>{item.label}</SidebarMenuButton>
              </SidebarMenuItem>
            );
          })}
        </SidebarMenu>
      </SidebarGroup>
    </Content>
  );
}
