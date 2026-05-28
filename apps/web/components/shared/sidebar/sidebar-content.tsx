"use client";

import {
  SidebarContent as Content,
  SidebarGroup,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import NextLink from "next/link";
import { usePathname } from "next/navigation";
import { sidebarItems } from "./sidebar-items";

export default function SidebarContent() {
  const pathname = usePathname();

  return (
    <Content>
      <SidebarGroup>
        <SidebarMenu>
          {sidebarItems.map((item) => (
            <SidebarMenuItem key={item.activeLink ?? item.title}>
              <SidebarMenuButton
                isActive={pathname === item.activeLink}
                tooltip={item.title}
                render={<NextLink href={item.href} />}
              >
                {item.icon}
                <span>{item.title}</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarGroup>
    </Content>
  );
}
